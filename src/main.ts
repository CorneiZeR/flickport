import { createAssist } from './assist.ts'
import '@fontsource-variable/inter'
import './style.css'
import {
  conversion,
  defaults,
  game,
  games,
  limits,
  mouseGain,
  padTrust,
  matchControls,
  verticalConversion,
  screen,
  picture,
  formatOf,
  isPreset,
  resolutions,
  sizeOf,
  filterMouse,
  rampTurn,
  similarity,
  initialSensitivity,
  profile,
  stick,
  speed,
  response,
  mouseY,
  restore,
  spread,
  type Match,
  type Mode,
  type Profile,
} from './model'
import { controllerMenu, isCod, mouseVertical, zoneFactor, type Curve } from './menus'
import { convertAds, magnification, sightFactor, nearest, pistolAims, sights, zoomName } from './ads'
import { card, gameList, icon, matching, page, pictureInput, tabs, zones } from './ui'
import { answer, decide, settingsKey, store } from './consent'
import { buttons, layout, shortName, type Labels } from './gamepad'
import { address, kind, lang, openLanguage, t } from './i18n'
import { kindAt, langKey, type Kind, type Lang } from './i18n/langs'
import { gameOf } from './slugs'
import { play } from './sound'
import { gameFiles, type Loaded } from './import'
import { collect } from './drop'
import { readLink, writeLink } from './link'
import type { createRange } from './range'

const $ = (id: string) => document.getElementById(id)!
$('app').innerHTML = page
// The static footer already knows the address of the repository.
const issues = document.querySelector<HTMLAnchorElement>('a[href$="/issues/new/choose"]')
if (issues) ($('report') as HTMLAnchorElement).href = issues.href
$('modes').innerHTML = tabs
const canvas = $('canvas') as HTMLCanvasElement
const modal = $('modal') as HTMLDialogElement
const sides = ['from', 'to'] as const
const advanced = { from: false, to: false }
const initial = () => ({
  values: {} as Record<string, { sens: number; y: number }>,
  profiles: {} as Record<string, Profile>,
  mouse: defaults('mouse'),
  pad: defaults('pad'),
  audio: true,
  raw: true,
  factor: 1,
  interval: 3,
  dot: '#baff38',
  linked: true,
  labels: 'auto' as Labels,
  // Claw grip: shoulder buttons and triggers trade places.
  claw: false,
  assist: true,
})
let config = initial()
try {
  const c = JSON.parse(localStorage.getItem(settingsKey) ?? 'null')
  if (
    c &&
    /^[#][0-9a-f]{6}$/i.test(c.dot) &&
    ['mouse', 'pad'].every((m) => sides.every((k) => games.some((g) => g.id === c[m]?.[k]?.id)))
  )
    config = { ...initial(), ...c }
  // Fields added in later releases get their default value.
  for (const m of ['mouse', 'pad'] as const) for (const k of sides) config[m][k] = restore(config[m][k])
} catch {
  /* Local storage may be blocked. */
}
function save() {
  store(settingsKey, JSON.stringify(config))
}
// Each mode has its own page, so the address always matches the active tab.
const modeOf = (page: Kind): Mode => (page === 'controller' ? 'pad' : 'mouse')
const kindOf = (m: Mode): Kind => (m === 'pad' ? 'controller' : 'main')
let mode = modeOf(kind())
// Index of the game whose settings drive the camera.
let live = 0
const stats = [
  { hits: 0, shots: 0 },
  { hits: 0, shots: 0 },
]
// Degrees turned since the last reset, to compare with the game on another screen.
let turned = 0
let active = false,
  valid = true,
  padName = '',
  errorTimer = 0
let expanded = false
let range: Awaited<ReturnType<typeof createRange>> | undefined
async function loadRange() {
  try {
    const { createRange } = await import('./range')
    range = await createRange(canvas)
    fit()
    range.rifle.then(updateSwitch, () => {})
    $('loading').remove()
    controls()
  } catch (e) {
    console.error(e)
    $('loading').remove()
    $('field').classList.add('failed')
    const message = document.createElement('p')
    message.className = 'fail'
    message.textContent =
      e instanceof Error && e.message === 'ViewModelLoadError' ? t.modelFailed : t.webglFailed
    $('field').append(message)
  }
}
function pair() {
  return config[mode]
}
function notify(msg: string) {
  $('toast').textContent = msg
  clearTimeout(errorTimer)
  errorTimer = window.setTimeout(() => ($('toast').textContent = ''), 3500)
}
function fmt(n: number, places = 3) {
  return Number(n.toFixed(places)).toString()
}
function display(n: number, p: Profile) {
  const step = limits(p, mode).step
  return step === 0.01 ? n.toFixed(2) : fmt(n, 6)
}
function reset() {
  turned = 0
  range?.reset()
  for (const s of stats) s.hits = s.shots = 0
  updateSwitch()
}
function updateSwitch() {
  const data = pair()
  const a = conversion(data, mode)
  sides.forEach((s, i) => {
    const value = i ? a.result : data.sens
    const { hits, shots } = stats[i]
    const button = $('live' + i)
    button.setAttribute('aria-pressed', String(live === i))
    button.innerHTML = `<span>${game(data[s].id).name.replace('Call of Duty: ', '')}</span><small>${valid ? display(value, data[s]) : '—'}<i></i>${hits} / ${shots}${shots ? ' · ' + Math.round((100 * hits) / shots) + '%' : ''}</small>`
  })
  $('zoom').hidden = !onSight()
  if (onSight()) $('zoom').textContent = zoomName(sight().stop)
  $('turn').hidden = !valid
  if (valid) {
    const turn = 360 / ((live ? a.output : a.input) * (onSight() ? sight().factor : 1))
    $('turn').textContent =
      (mode === 'mouse' ? `${turn.toFixed(2)} ${t.cm}` : `≈ ${turn.toFixed(2)} ${t.s}`) + ' ' + t.perTurn
  }
}
// Weapon and sight. `aim` runs from 0 at the hip to 1 on the sight.
let aiming = false,
  aim = 0,
  zoom = 4,
  loaded = 0,
  magnified = 0
let turn = { x: 0, y: 0 }
const armed = () => range?.avatar.weapon() ?? 'pistol'
// The current sight in the live game and its speed relative to the hip.
function sight() {
  const data = pair(),
    p = data[sides[live]]
  const rifle = armed() === 'rifle'
  const stop = nearest(sights(p.id, mode, rifle), rifle ? zoom : 1)
  const hip = live ? conversion(data, mode).result : data.sens
  const source = live ? { ...p, ads: convertAds(data.from, p, mode, data.sens, hip) } : p
  return { stop, size: magnification(p, stop), factor: sightFactor(source, mode, stop, hip) }
}
// Some games have no pistol sights, so the button does nothing there.
const canAim = () => armed() === 'rifle' || pistolAims(pair()[sides[live]].id)
const onSight = () => aiming && canAim()
function setAim(on: boolean) {
  if (aiming === on) return
  aiming = on
  if (on && active && !canAim()) notify(t.noSights)
  updateSwitch()
}
function changeZoom(step: number) {
  if (!aiming || armed() !== 'rifle') return
  const stops = sights(pair()[sides[live]].id, mode, true)
  const index = stops.indexOf(nearest(stops, zoom)) + step
  if (!stops[index]) return
  zoom = stops[index].zoom
  if (config.audio) play('zoom')
  updateSwitch()
}
function changeWeapon() {
  if (!range?.avatar.equip(armed() === 'pistol' ? 'rifle' : 'pistol')) return
  if (config.audio) play('weapon')
  updateSwitch()
}
// Places the picture of the live game on a monitor that fits into the field. The size of the
// field, full screen included, changes neither the resolution nor the shape.
function fit() {
  const p = pair()[sides[live]]
  const { width, height, shape, stretch } = picture(p)
  const field = $('field')
  // Both games share one monitor, so a switch keeps the scale.
  const monitor = Math.max(...sides.map((s) => picture(pair()[s]).monitor))
  const h = Math.min(field.clientHeight, field.clientWidth / monitor)
  field.style.setProperty('--view-w', h * shape + 'px')
  field.style.setProperty('--view-h', h + 'px')
  field.style.setProperty('--monitor-w', h * monitor + 'px')
  field.style.setProperty('--wide', String(1 / stretch))
  range?.setResolution(width, height)
  showSize()
}
function showSize() {
  const p = pair()[sides[live]]
  // A slow GPU gets fewer pixels, and the label tells the real number.
  const size = range ? `${canvas.width} × ${canvas.height}` : p.resolution.replace('x', ' × ')
  $('size').textContent = `${size} · ${formatOf(p.resolution)}`
}
function setLive(next: number, announce = true) {
  if (live === next) return
  live = next
  held = 0
  turn = { x: 0, y: 0 }
  filtered = { x: 0, y: 0 }
  fit()
  updateSwitch()
  if (!announce) return
  if (config.audio) play('switch')
  const label = $('live')
  label.textContent = game(pair()[sides[live]].id).name
  label.classList.remove('show')
  void label.offsetWidth
  label.classList.add('show')
}
function render() {
  const data = pair()
  $('settings').title = mode === 'pad' ? t.padSettings : t.mouseSettings
  $('settings').setAttribute('aria-label', $('settings').title)
  if (mode === 'pad' && data.to.auto) matchControls(data.from, data.to)
  for (const name of ['mouse', 'pad'] as const) {
    const tab = $(name) as HTMLAnchorElement
    tab.href = address(lang, kindOf(name))
    if (name === mode) tab.setAttribute('aria-current', 'page')
    else tab.removeAttribute('aria-current')
  }
  sides.forEach((s) => ($(s).innerHTML = card(s, data, mode, advanced[s])))
  $('audio').innerHTML = icon(config.audio ? 'Volume2' : 'VolumeX', 20)
  $('audio').title = config.audio ? t.soundOff : t.soundOn
  $('audio').setAttribute('aria-label', $('audio').title)
  $('audio').setAttribute('aria-pressed', String(config.audio))
  $('status').hidden = mode === 'mouse'
  updateStatus()
  $('matching').innerHTML = matching(data.match ?? 'turn')
  document.documentElement.style.setProperty('--aim', config.dot)
  fit()
  calculate()
}
function updateStatus() {
  if (mode !== 'pad') return
  $('status').textContent = padName ? t.connected(shortName(padName)) : t.connect
  const open = document.createElement('button')
  open.textContent = t.padSettings
  open.onclick = padDialog
  $('status').append(' ', open)
}
function calculate() {
  const data = pair()
  const { from, to } = data,
    mouse = mode === 'mouse'
  const a = conversion(data, mode),
    b = mouse ? { ...a, ratio: null } : verticalConversion(data)
  const warnings: string[] = []
  // With equal views both ways of matching give the same number.
  $('matching').hidden = !mouse || Math.abs(spread(from) / spread(to) - 1) < 0.005
  valid = !document.querySelector('.pair input:invalid') && a.input > 0 && a.output > 0
  if (!mouse && (from.inner >= from.outer || to.inner >= to.outer)) {
    valid = false
    warnings.push(t.warn.stick)
  }
  if (mouse && [from, to].some((p) => p.measured && (p.a >= p.b || p.cmA <= p.cmB))) {
    valid = false
    warnings.push(t.warn.path)
  }
  if (
    !mouse &&
    [from, to].some((p) => p.timed && p.second && (p.ref2 <= p.ref || p.seconds2 >= p.seconds))
  ) {
    valid = false
    warnings.push(t.warn.time)
  }
  if (!mouse && (!Number.isFinite(b.output) || b.output <= 0 || b.input <= 0)) valid = false
  if (!mouse)
    for (const side of sides) {
      const p = data[side]
      if (advanced[side] && p.outer > p.inner) {
        const path = Array.from(
          { length: 101 },
          (_, i) => (i ? 'L' : 'M') + i * 2.4 + ' ' + (80 - 80 * response(p, i / 100)),
        ).join(' ')
        $('curve-' + side).setAttribute('d', path)
      }
    }
  if (!valid && active) stop()
  if (!valid && !warnings.length) {
    const bad = document.querySelector<HTMLInputElement>('.pair input:invalid')
    if (!bad) warnings.push(t.warn.invalid)
    else if (bad.step === '1') warnings.push(t.warn.whole(bad.min, bad.max))
    else warnings.push(t.warn.limits(bad.min, bad.max, bad.step === 'any' ? '' : bad.step))
    // Call of Duty moved from 1–20 to 0.10–4.00, so the two are easy to mix up.
    const typed = bad && ['sens', 'y'].includes(bad.dataset.key!) ? bad.valueAsNumber : NaN
    if (!mouse && game(from.id).pad === 'legacy' && typed <= 4 && typed % 1)
      warnings.push(t.warn.newScale)
  }
  if (valid) {
    if (a.outside || (!mouse && b.outside)) warnings.push(t.warn.outside)
    if (Math.abs(a.error) > 0.005)
      warnings.push(t.warn.rounding((a.error > 0 ? '+' : '') + a.error.toFixed(2)))
    if (!mouse && Math.abs(b.error) > 0.005) warnings.push(t.warn.vertical(b.error.toFixed(2)))
    const rough = mouse
      ? [from, to].filter((p) => !p.measured && game(p.id).trust !== 'high').map((p) => game(p.id).name)
      : []
    if (rough.length) warnings.push(t.warn.rough([...new Set(rough)]))
    if (mouse && to.id === 'r6' && !to.measured && !a.outside && Math.abs(a.error) > 0.005)
      warnings.push(t.warn.siege(((to.unit * a.wanted) / a.output).toFixed(6)))
    if (mouse && (!config.raw || [from, to].some((p) => p.accel || p.filtering || p.smoothing)))
      warnings.push(t.warn.processed)
    if (mouse && [from, to].some((p) => p.measured)) warnings.push(t.warn.measured)
    if (mouse && data.match === 'view' && !$('matching').hidden) warnings.push(t.warn.view)
    if (
      mouse &&
      mouseVertical(from.id) &&
      Math.abs(mouseY(data).share - 1) > 0.001 &&
      !mouseVertical(to.id)
    )
      warnings.push(t.warn.noVertical)
    if (!mouse) {
      if (b.ratio !== null) warnings.push(t.warn.setRatio(b.ratio))
      if (controllerMenu(from.id)?.ratio) warnings.push(t.warn.usedRatio(from.ratio))
      if (
        !controllerMenu(to.id)?.axes &&
        !controllerMenu(to.id)?.ratio &&
        Math.abs(b.input - a.input) > 0.001
      )
        warnings.push(t.warn.oneAxis)
      const unknown = [
        padTrust(from, data.sens) === 'unknown' ? game(from.id).name : '',
        padTrust(to, a.result) === 'unknown' ? game(to.id).name : '',
      ].filter(Boolean)
      if (unknown.length && from.id !== to.id) warnings.push(t.warn.unknown(unknown))
      else if (isCod(from.id) !== isCod(to.id)) warnings.push(t.warn.community)
      if (from.id === 'apex' && from.id !== to.id) warnings.push(t.warn.extraYaw)
      if (to.id === 'apex') {
        const round = (n: number) => Math.min(500, Math.round(n / 10) * 10)
        warnings.push(t.warn.alc(round(a.input), round(b.input)))
      }
      if (controllerMenu(to.id)?.curves.length && to.auto && from.curve !== to.curve)
        warnings.push(t.warn.curve)
      if (from.boost || from.boostY || to.boost || to.boostY) warnings.push(t.warn.boost)
    }
    config.values[mode + from.id] = { sens: data.sens, y: data.y }
    for (const side of sides) {
      const p = data[side]
      config.profiles[mode + side + p.id] = { ...p }
    }
    save()
  }
  const ads = valid ? convertAds(from, to, mode, data.sens, a.result) : {}
  document.querySelectorAll('[data-out]').forEach((el) => {
    const value = ads[(el as HTMLElement).dataset.out!]
    el.textContent = value === undefined ? '—' : String(value)
  })
  if ($('zones'))
    $('zones').innerHTML =
      zones(to)
        .map(
          (z) => `<span>${z.label} <b>${fmt(to[z.key] / zoneFactor(to, z.key))}${z.suffix}</b></span>`,
        )
        .join('') +
      // A hidden menu default would change the turn speed, so the value in use is always shown.
      (controllerMenu(to.id)?.acceleration === 'dice'
        ? `<span>${to.id === 'bf1' || to.id === 'bfV' ? t.stickAccel : t.sideAccel} <b>${to.acceleration}%</b></span>`
        : '') +
      `<span>${t.similar} <b>≈ ${Math.round(similarity(from, to))}%</b></span>`
  if ($('mouseY')) {
    const menu = mouseVertical(to.id)!
    const { value } = mouseY(data)
    $('mouseY').innerHTML =
      `<span>${menu.kind === 'axis' ? t.mouseY : t.mouseYRatio} <b>${valid && value !== null ? fmt(value) : '—'}</b></span>`
  }
  $('result').textContent = valid ? display(a.result, to) : '—'
  if (!mouse && $('resultY')) $('resultY').textContent = valid ? display(b.result, to) : '—'
  $('fromDistance').textContent = valid
    ? (!mouse && !from.timed ? '≈ ' : '') + (360 / a.input).toFixed(2)
    : '—'
  $('toDistance').textContent = valid
    ? (!mouse && !to.timed ? '≈ ' : '') + (360 / a.output).toFixed(2)
    : '—'
  $('warnings').hidden = !warnings.length
  $('warnings').textContent = warnings.join('\n')
  document.querySelectorAll<HTMLButtonElement>('.copy,#swap').forEach((el) => (el.disabled = !valid))
  updateSwitch()
  controls()
}
function controls() {
  const mouse = mode === 'mouse'
  const names = buttons(config.labels, padName, config.claw)
  $('start').innerHTML = icon(active ? 'Pause' : 'Play', 18) + (active ? t.stop : t.start)
  ;($('start') as HTMLButtonElement).disabled = !valid || !range
  $('tips').innerHTML = mouse
    ? icon('Mouse', 17) +
      `<span>${t.tips({ fire: t.lmb, aim: t.rmb, weapon: '<kbd>Q</kbd>', zoom: t.wheel, change: '<kbd>E</kbd>' })}</span>`
    : icon('Gamepad2') +
      `<span>${t.tips({ fire: `<kbd>${names.fire}</kbd>`, aim: `<kbd>${names.aim}</kbd>`, weapon: `<kbd>${names.weapon}</kbd>`, zoom: `<kbd>${names.zoom}</kbd>`, change: `<kbd>${names.change}</kbd>` })}</span>`
  $('device').innerHTML = active
    ? `<kbd>${mouse ? 'Esc' : names.back}</kbd> ${t.finish}`
    : mouse
      ? `<kbd>R</kbd> ${t.resetShort}`
      : padName
        ? t.padReady
        : t.padWaiting
  $('field').classList.toggle('running', active)
  // The keyboard key is useless with a controller in the hands.
  $('swapKey').textContent = !mouse && padName ? names.change : 'E'
}
// Relative addresses would point elsewhere once a tab changes the page address.
for (const el of document.querySelectorAll<HTMLLinkElement | HTMLAnchorElement>(
  'link[href], footer a[href]',
))
  el.href = el.href + ''
for (const el of document.querySelectorAll<HTMLImageElement>('.intro img')) el.src = el.src + ''
function changeMode(m: Mode, page = kindOf(m)) {
  stop()
  mode = m
  document.documentElement.dataset.kind = page
  advanced.from = advanced.to = false
  render()
  reset()
}
// Replace the text that differs between the pages. The range keeps running.
async function loadText() {
  const wanted = mode
  try {
    const response = await fetch(location.pathname)
    if (!response.ok) throw new Error(String(response.status))
    const next = new DOMParser().parseFromString(await response.text(), 'text/html')
    if (wanted !== mode) return
    for (const part of ['h1', '.seo', 'link[rel=canonical]', 'meta[name=description]'])
      document.querySelector(part)!.replaceWith(next.querySelector(part)!)
  } catch {
    if (wanted === mode) location.reload()
  }
}
for (const m of ['mouse', 'pad'] as const)
  $(m).onclick = (e) => {
    // Let the browser open a new tab or window when asked to.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (m === mode) return
    history.pushState(null, '', address(lang, kindOf(m)))
    changeMode(m)
    share()
    void loadText()
  }
window.addEventListener('popstate', () => {
  const page = kindAt(location.pathname)
  const m = modeOf(page)
  if (m === mode) return
  changeMode(m, page)
  share()
  void loadText()
})
$('audio').onclick = () => {
  config.audio = !config.audio
  render()
  save()
  if (config.audio) play('hit')
}
$('lang').onchange = (e) => openLanguage((e.target as HTMLSelectElement).value as Lang)
$('reset').onclick = reset
sides.forEach((_, i) => ($('live' + i).onclick = () => setLive(i)))
function expand() {
  expanded = !expanded
  $('range').classList.toggle('expanded', expanded)
  document.body.classList.toggle('wide', expanded)
  $('expand').innerHTML = icon(expanded ? 'Shrink' : 'Expand', 18)
  $('expand').title = expanded ? t.collapse : t.fullscreen
  $('expand').setAttribute('aria-label', $('expand').title)
}
$('expand').onclick = expand
$('swap').onclick = () => {
  const data = pair()
  const upright = mode === 'mouse' ? mouseY(data).live : 1
  const { result } = conversion(data, mode),
    vertical = mode === 'pad' ? verticalConversion(data) : null
  if (mode === 'mouse' && data.from.dpi !== data.to.dpi) config.factor = 1
  data.to.ads = convertAds(data.from, data.to, mode, data.sens, result)
  ;[data.from, data.to] = [data.to, data.from]
  data.sens = result
  if (mode === 'mouse' && mouseVertical(data.from.id)) {
    const { horizontal } = data.from
    data.from.vertical = upright * (data.from.id === 'delta' ? horizontal : 1)
  }
  if (vertical) {
    data.y = vertical.result
    data.from.ratio = vertical.ratio ?? 100
    data.to.auto = false
  }
  render()
  reset()
  share()
}
function dialog(title: string, content: string) {
  stop()
  modal.innerHTML = `<div class="top"><h2>${title}</h2><button id="close" aria-label="${t.close}">${icon('X', 20)}</button></div>${content}`
  $('close').onclick = () => modal.close()
  modal.showModal()
}
modal.onclick = (e) => {
  if (e.target !== modal) return
  const r = modal.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    modal.close()
}
$('settings').onclick = () => {
  if (mode === 'pad') {
    padDialog()
    return
  }
  dialog(
    t.mouseSettings,
    `
    <label class="toggle"><input id="raw" type="checkbox" ${config.raw ? 'checked' : ''}>${t.raw}</label>
    <p>${t.rawOn}</p>
    <p>${t.rawOff}</p>
    <h3>${t.scale}</h3>
    <p>${t.scaleNote(fmt(config.factor, 5))}</p>
    <button class="primary" id="calibrate">${t.calibrate}</button>
    <button class="muted" id="clearFactor">${t.clearScale}</button>`,
  )
  $('raw').onchange = (e) => {
    config.raw = (e.target as HTMLInputElement).checked
    config.factor = 1
    modal.close()
    calculate()
  }
  $('clearFactor').onclick = () => {
    config.factor = 1
    modal.close()
    calculate()
  }
  $('calibrate').onclick = () => {
    if (mode !== 'mouse' || !valid || !range) {
      notify(t.chooseMouse)
      return
    }
    modal.close()
    void capture(true)
  }
}
function padDialog() {
  const text = () => {
    const now = buttons(config.labels, padName, config.claw)
    $('clawLabel').textContent = t.claw(now.bumpers, now.triggers)
    $('clawNote').textContent = t.clawNote(now.fire, now.aim, now.change)
    controls()
    save()
  }
  const options = [
    ['auto', t.labelsAuto],
    ['xbox', 'Xbox'],
    ['ps', 'PlayStation'],
  ]
  dialog(
    t.padSettings,
    `<label class="toggle"><input id="claw" type="checkbox" ${config.claw ? 'checked' : ''}><span id="clawLabel"></span></label>
    <p id="clawNote"></p>
    <label class="toggle"><input id="assist" type="checkbox" ${config.assist ? 'checked' : ''}><span>${t.assist}</span></label>
    <p>${t.assistNote}</p>
    <label>${t.labels}<select id="labels">${options.map(([id, name]) => `<option value="${id}" ${config.labels === id ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
    <p>${t.labelsNote}</p>`,
  )
  $('claw').onchange = (e) => {
    config.claw = (e.target as HTMLInputElement).checked
    text()
  }
  $('assist').onchange = (e) => {
    config.assist = (e.target as HTMLInputElement).checked
    save()
  }
  $('labels').onchange = (e) => {
    config.labels = (e.target as HTMLSelectElement).value as Labels
    text()
  }
  text()
}
$('size').onclick = () => $('targets').click()
$('targets').onclick = () => {
  const own = { from: false, to: false }
  for (const s of sides) own[s] = !isPreset(pair()[s].resolution)
  const block = (s: (typeof sides)[number]) => pictureInput(pair()[s], s, own[s])
  const pictures = () => sides.map(block).join('')
  dialog(
    t.rangeSettings,
    `<div id="pictures">${pictures()}</div>
  <p>${t.pictureNote}</p>
  <label>${t.interval}<select id="interval">
  ${[0, 1, 2, 3, 5, 10].map((n) => `<option value="${n}" ${config.interval === n ? 'selected' : ''}>${n ? n + ' ' + t.s : t.onHit}</option>`).join('')}</select></label>
  <p>${t.intervalNote}</p>
  <label>${t.aimColor}<input type="color" value="${config.dot}" id="color"></label>
  <p>${t.rangeNote}</p>`,
  )
  const sideOf = (el: Element) =>
    el.closest<HTMLElement>('fieldset')!.dataset.side as (typeof sides)[number]
  const apply = () => {
    // The new size gets a fresh chance to run at full quality.
    quality = 1
    slow = 0
    range?.setQuality(1)
    fit()
    calculate()
  }
  $('pictures').onclick = (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-picture]')
    if (!button) return
    const side = sideOf(button)
    const { value } = button
    const key = button.dataset.picture!
    const p = pair()[side]
    if (key === 'bars') p.bars = value === 'true'
    if (key === 'own') own[side] = true
    if (key === 'resolution') p.resolution = value
    if (key === 'format') {
      // The closest height keeps the picture about as sharp as before.
      const { height } = picture(p)
      const miss = (r: string) => Math.abs(sizeOf(r)!.height - height)
      p.resolution = [...resolutions[value]].sort((a, b) => miss(a) - miss(b))[0]
    }
    if (key === 'resolution' || key === 'format') own[side] = false
    $('pictures').innerHTML = pictures()
    const block = $('pictures').querySelector(`[data-side=${side}]`)!
    const next = key === 'own' ? '[data-size=width]' : `[data-picture=${key}][value="${value}"]`
    block.querySelector<HTMLElement>(next)?.focus()
    apply()
  }
  $('pictures').oninput = (e) => {
    const field = (e.target as Element).closest('fieldset')!
    const side = sideOf(field)
    const [width, height] = [...field.querySelectorAll<HTMLInputElement>('[data-size]')].map(
      (el) => el.value,
    )
    const resolution = `${Number(width)}x${Number(height)}`
    if (!sizeOf(resolution)) return
    pair()[side].resolution = resolution
    // The fields being typed in stay, everything that depends on them is redrawn.
    const next = document.createElement('div')
    next.innerHTML = block(side)
    for (const part of ['.formats', '.sizes', '.scale', '.hint'])
      field.querySelector(part)!.replaceWith(next.querySelector(part)!)
    apply()
  }
  $('interval').onchange = (e) => {
    config.interval = Number((e.target as HTMLSelectElement).value)
    save()
  }
  $('color').oninput = (e) => {
    config.dot = (e.target as HTMLInputElement).value
    document.documentElement.style.setProperty('--aim', config.dot)
    save()
  }
}
function pick(side: (typeof sides)[number]) {
  const data = pair(),
    p = data[side]
  dialog(
    side === 'from' ? t.from : t.to,
    `<div class="input filter">${icon('Search')}<input id="query" autofocus aria-label="${t.search}" placeholder="${t.search}…"></div><div id="list"></div>`,
  )
  const search = $('query') as HTMLInputElement
  const filter = () => ($('list').innerHTML = gameList(search.value, p.id, mode))
  filter()
  search.oninput = filter
  search.focus()
  $('list').onclick = (e) => {
    const id = (e.target as Element).closest('button')?.dataset.game
    if (!id) return
    modal.close()
    if (id === p.id) return
    const saved = config.profiles[mode + side + id] && restore(config.profiles[mode + side + id])
    data[side] = saved
      ? { ...saved, dpi: p.dpi, measured: saved.measured && saved.dpi === p.dpi }
      : profile(id, p.dpi)
    if (mode === 'pad' && side === 'to') data.to.auto = true
    if (side === 'from') {
      const menu = controllerMenu(id)
      const previous = config.values[mode + id]
      if (previous) Object.assign(data, previous)
      else if (mode === 'pad' && menu) {
        data.sens = menu.x
        data.y = menu.y
      } else data.sens = initialSensitivity(id)
      if (mode === 'pad') data.to.auto = true
    }
    render()
    reset()
    share()
  }
}
function applyLoaded({ sens, y, profile: values, check }: Loaded) {
  const data = pair()
  if (sens !== undefined) data.sens = sens
  if (y !== undefined) data.y = y
  // Own mouse measurements belong to one field of view.
  if (values.fov !== undefined && values.fov !== data.from.fov) data.from.measured = false
  Object.assign(data.from, values)
  if (mode === 'pad') data.to.auto = true
  render()
  reset()
  if (check.length) dialog(t.load.title, `<p>${t.load.check}</p><p>${check.join('<br>')}</p>`)
  else {
    modal.close()
    notify(t.load.done)
  }
}
function loadDialog() {
  const { folder, inside, owner, read } = gameFiles(pair().from.id, mode)!
  dialog(
    t.load.title,
    `<p>${t.load.how}</p>
    <div class="input path"><code>${folder}</code><button id="copyPath" class="copy" aria-label="${t.copy}" title="${t.copy}">${icon('Copy', 17)}</button></div>
    ${inside ? `<p>${t.load.inside(`<code>${inside}</code>`)}${inside.startsWith('ID') ? ' ' + t.load.account : ''}</p>` : ''}
    ${folder.includes('Documents') ? `<p>${t.load.documents}</p>` : ''}
    <div class="drop" id="drop"><label class="primary">${t.load.choose}<input id="files" type="file" multiple></label><span>${t.load.drop}</span></div>
    <div id="found" role="status"></div>
    <p>${t.load.local}</p>`,
  )
  $('copyPath').onclick = async () => {
    try {
      await navigator.clipboard.writeText(folder)
      $('copyPath').innerHTML = icon('Check', 17)
    } catch {
      notify(t.copyFailed(folder))
    }
  }
  const show = async (files: File[]) => {
    const box = $('found')
    const found: { file: File; store: string; loaded: Loaded }[] = []
    for (const file of files) {
      const store = owner(file.name)
      // Real files take about 20 KB.
      if (!store || file.size > 5e6) continue
      const loaded = await file.arrayBuffer().then(
        (data) => read(data, mode),
        () => null,
      )
      if (loaded) found.push({ file, store, loaded })
    }
    if (!box.isConnected) return
    found.sort((a, b) => b.file.lastModified - a.file.lastModified)
    // Games keep copies. There is nothing to choose between when they say the same.
    const [first, ...rest] = found.map(({ loaded }) => JSON.stringify(loaded))
    if (first && rest.every((other) => other === first)) {
      applyLoaded(found[0].loaded)
      return
    }
    const time = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' })
    box.innerHTML = found.length
      ? `<h3>${t.load.which}</h3>` +
        found
          .map(
            ({ file, store, loaded: { sens, y } }, i) =>
              `<button data-found="${i}"><b>${store}</b><span>${sens === undefined ? file.name : `${t.sens}: ${y === undefined ? sens : sens + ' / ' + y}`}</span><small>${time.format(file.lastModified)}</small></button>`,
          )
          .join('')
      : `<p>${t.load.none}</p>`
    box.onclick = (e) => {
      const button = (e.target as Element).closest<HTMLElement>('[data-found]')
      if (button) applyLoaded(found[Number(button.dataset.found)].loaded)
    }
  }
  $('files').onchange = (e) => void show(Array.from((e.target as HTMLInputElement).files ?? []))
  const drop = $('drop')
  drop.ondragover = (e) => {
    e.preventDefault()
    drop.classList.add('over')
  }
  drop.ondragleave = () => drop.classList.remove('over')
  drop.ondrop = (e) => {
    e.preventDefault()
    drop.classList.remove('over')
    if (e.dataTransfer) void collect(e.dataTransfer).then(show)
  }
}
for (const side of sides) {
  const el = $(side)
  el.onclick = async (e) => {
    const button = (e.target as Element).closest('button')
    if (!button) return
    if (button.dataset.help) {
      dialog(button.dataset.name!, `<p>${t.help[button.dataset.help as keyof typeof t.help]}</p>`)
      return
    }
    if (button.id === 'sync') {
      pair().to.auto = true
      render()
    }
    if (button.dataset.load !== undefined) loadDialog()
    if (button.dataset.pick) pick(side)
    if (button.dataset.advanced) {
      advanced[side] = !advanced[side]
      render()
    }
    if (button.dataset.copy) {
      const value = $(button.dataset.copy).textContent!
      try {
        await navigator.clipboard.writeText(value)
        button.innerHTML = icon('Check', 17)
        setTimeout(() => (button.innerHTML = icon('Copy', 17)), 1300)
      } catch {
        notify(t.copyFailed(value))
      }
    }
  }
  el.oninput = (e) => {
    const field = e.target as HTMLInputElement
    if (field.dataset.ads) {
      const p = pair()[side]
      if (field.validity.valid) p.ads = { ...p.ads, [field.dataset.ads]: field.valueAsNumber }
      calculate()
      return
    }
    const name = field.dataset.key
    if (!name) return
    const data = pair(),
      p = data[side]
    if (field.type === 'checkbox') {
      if (name === 'second') p.second = field.checked
      if (name === 'timed') {
        // Start from the current estimate, so enabling the option changes nothing.
        if (field.checked && !p.timed) {
          p.seconds = Number((360 / speed(p, p.ref, 'pad')).toFixed(3))
          p.seconds2 = Number((360 / speed(p, p.ref2, 'pad')).toFixed(3))
        }
        p.timed = field.checked
      }
      if (name === 'measured') {
        if (field.checked && !p.measured) {
          p.cmA = Number((360 / speed(p, p.a, 'mouse')).toFixed(4))
          p.cmB = Number((360 / speed(p, p.b, 'mouse')).toFixed(4))
        }
        p.measured = field.checked
      }
      render()
      return
    }
    if (field.tagName === 'SELECT') {
      if (name === 'curve') {
        p.curve = field.value as Curve
        if (side === 'to') p.auto = false
      }
      if (name === 'adsFov') p.adsFov = field.value === 'affected' ? 'affected' : 'independent'
      if (name === 'focal') p.focal = field.value === 'true'
      if (name === 'smoothing') p.smoothing = field.value === 'true'
      render()
      return
    }
    if (!field.validity.valid) {
      calculate()
      return
    }
    const factor = zoneFactor(p, name)
    const value = factor === 1 ? field.valueAsNumber : Math.round(field.valueAsNumber * factor)
    if (
      mode === 'pad' &&
      [
        'inner',
        'outer',
        'axial',
        'acceleration',
        'boost',
        'boostY',
        'ramp',
        'zoomBoost',
        'zoomBoostY',
        'zoomRamp',
      ].includes(name)
    ) {
      if (side === 'to') {
        p.auto = false
        if ($('sync')) $('sync').textContent = t.autoOff
      }
    }
    if (name === 'vertical') {
      const menu = mouseVertical(p.id)!
      p.vertical = field.valueAsNumber / (menu.kind === 'axis' ? data.sens : menu.scale)
      calculate()
      return
    }
    if (name === 'sens' && mode === 'mouse' && mouseVertical(p.id)?.kind === 'axis') {
      // The second axis keeps its share until it is changed by hand.
      const other = $(side).querySelector<HTMLInputElement>('[data-key=vertical]')
      if (other) other.value = fmt(p.vertical * value, 4)
    }
    if (name === 'sens' || name === 'y') data[name] = value
    else if (name in p) {
      let redraw = false
      Object.assign(p, { [name]: value })
      if (name === 'fov' && p.measured) {
        p.measured = false
        redraw = true
      }
      if (name === 'dpi') {
        if (p.measured || (side === 'from' && config.linked && data.to.measured)) {
          p.measured = false
          if (side === 'from' && config.linked) data.to.measured = false
          notify(t.dpiChanged)
          redraw = true
        }
        if (side === 'to') config.linked = data.from.dpi === value
        if (side === 'from') {
          config.factor = 1
          if (config.linked) {
            data.to.dpi = value
            ;($('to').querySelector('[data-key="dpi"]') as HTMLInputElement).value = String(value)
          }
        }
      }
      if (redraw) {
        render()
        return
      }
    }
    if (mode === 'pad' && side === 'from' && data.to.auto) {
      matchControls(data.from, data.to)
      $('to').innerHTML = card('to', data, mode, advanced.to)
    }
    calculate()
  }
}
$('matching').onchange = (e) => {
  config.mouse.match = (e.target as HTMLSelectElement).value as Match
  calculate()
}
$('matching').onclick = (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-help]')
  if (button) dialog(button.dataset.name!, `<p>${t.help.match}</p>`)
}
let filtered = { x: 0, y: 0 }
let next = 0,
  previous = 0,
  held = 0,
  calibrating = false,
  travel = 0,
  lastMouse = 0
function begin() {
  reset()
  range?.avatar.settle()
  active = true
  previous = performance.now()
  lastMouse = 0
  next = previous + config.interval * 1000
  held = 0
  turn = { x: 0, y: 0 }
  filtered = { x: 0, y: 0 }
  controls()
}
function stop() {
  active = calibrating = false
  setAim(false)
  if (document.pointerLockElement === canvas) document.exitPointerLock()
  controls()
}
async function capture(measure = false) {
  if (!canvas.requestPointerLock) {
    notify(t.noLock)
    return
  }
  calibrating = measure
  travel = 0
  try {
    const pending = canvas.requestPointerLock({ unadjustedMovement: config.raw })
    if (!pending && config.raw) notify(t.rawUnconfirmed)
    await pending
  } catch {
    calibrating = false
    notify(t.lockFailed)
  }
}
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement !== canvas) {
    active = calibrating = false
    setAim(false)
    controls()
    return
  }
  if (calibrating) notify(t.swipe)
  else begin()
})
document.addEventListener('pointerlockerror', () => notify(t.lockError))
function pad() {
  try {
    return Array.from(navigator.getGamepads?.() ?? []).find(
      (p) => p?.connected && p.mapping === 'standard',
    )
  } catch {
    return null
  }
}
function start() {
  if (active) {
    stop()
    return
  }
  if (!valid || !range) return
  if (!expanded) $('range').scrollIntoView({ block: 'nearest' })
  if (mode === 'mouse') void capture()
  else if (pad()) begin()
  else notify(t.needPad)
}
$('start').onclick = start
canvas.onclick = () => {
  if (!active && !calibrating) start()
}
function shoot() {
  if (!active || !range || !range.avatar.ready() || performance.now() < loaded) return
  const rifle = armed() === 'rifle'
  // The bolt has to cycle before the next round.
  loaded = performance.now() + (rifle ? 700 : 0)
  const hit = range.shoot()
  stats[live].shots++
  if (hit) stats[live].hits++
  if (config.audio) play(hit ? 'hit' : 'shot', rifle)
  updateSwitch()
}
document.addEventListener('mousedown', (e) => {
  if (document.pointerLockElement !== canvas || !active) return
  if (e.button === 0) shoot()
  if (e.button === 2) setAim(true)
})
document.addEventListener('mouseup', (e) => {
  if (e.button === 2) setAim(false)
})
canvas.addEventListener(
  'wheel',
  (e) => {
    if (!active || mode !== 'mouse') return
    e.preventDefault()
    // A touchpad sends a long series of small steps, a wheel sends one large one.
    scrolled += e.deltaY * (e.deltaMode ? 40 : 1)
    if (Math.abs(scrolled) < 40) return
    changeZoom(scrolled < 0 ? 1 : -1)
    scrolled = 0
  },
  { passive: false },
)
let scrolled = 0
canvas.addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== canvas) return
  if (calibrating) {
    travel += e.movementX
    return
  }
  if (!active || mode !== 'mouse') return
  const data = pair(),
    a = conversion(data, 'mouse')
  const k = (2.54 * config.factor) / data.from.dpi
  const speed =
    (k * Math.hypot(e.movementX, e.movementY) * 1000) / Math.max(0.5, e.timeStamp - lastMouse)
  lastMouse = e.timeStamp
  const p = data[sides[live]],
    gain = k * (live ? a.output : a.input) * mouseGain(p, speed) * sight().factor ** aim
  filtered.x = filterMouse(p, filtered.x, e.movementX)
  filtered.y = filterMouse(p, filtered.y, e.movementY)
  const y = mouseY(data)
  turned += filtered.x * gain
  range?.rotate(filtered.x * gain, filtered.y * gain * (live ? y.live : y.share))
})
document.addEventListener('keydown', (e) => {
  if (modal.open) return
  if (calibrating && e.code === 'Space') {
    e.preventDefault()
    stop()
    if (travel < 10) {
      notify(t.tooShort)
      return
    }
    config.factor = (10 * config.mouse.from.dpi) / (2.54 * travel)
    save()
    notify(t.measuredScale(fmt(config.factor, 5)))
    return
  }
  if (e.code === 'Escape') {
    if (active || calibrating) stop()
    else if (expanded) expand()
  }
  if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'KeyR') reset()
  if (e.code === 'KeyQ' && !e.repeat) changeWeapon()
  if ((e.code === 'KeyE' || (active && e.code === 'Tab')) && !e.repeat) {
    e.preventDefault()
    setLive(1 - live)
  }
})
window.addEventListener('blur', stop)
new ResizeObserver(fit).observe($('field'))
// Buttons held in the previous frame, so that one press counts once.
let down: Record<string, boolean> = {}
const assist = createAssist()
function controller(dt: number) {
  const gp = pad()
  if ((gp?.id ?? '') !== padName) {
    padName = gp?.id ?? ''
    updateStatus()
    controls()
  }
  const radius = Math.min(1, Math.hypot(gp?.axes[2] ?? 0, gp?.axes[3] ?? 0))
  for (const s of sides)
    if (advanced[s] && valid) {
      const value = response(pair()[s], radius)
      const point = $('point-' + s)
      if (
        point.getAttribute('cx') === String(radius * 240) &&
        point.getAttribute('cy') === String(80 - value * 80)
      )
        continue
      point.setAttribute('cx', String(radius * 240))
      point.setAttribute('cy', String(80 - value * 80))
      $('raw-' + s).textContent = Math.round(radius * 100) + '%'
      $('out-' + s).textContent = Math.round(value * 100) + '%'
    }
  if (!active) return
  if (!gp || gp.buttons[layout(config.claw).stop]?.pressed) {
    stop()
    return
  }
  const data = pair(),
    horizontal = conversion(data, 'pad'),
    vertical = verticalConversion(data)
  const v = stick(data[sides[live]], gp.axes[2] ?? 0, gp.axes[3] ?? 0, held, aim)
  held = v.outer ? held + dt * 1000 : 0
  const p = data[sides[live]]
  const top = live ? horizontal.output : horizontal.input
  const factor = sight().factor ** aim
  const x = (v.x * top + v.extraX) * factor,
    y = (v.y * (live ? vertical.output : vertical.input) + v.extraY) * factor
  turn = { x: rampTurn(p, turn.x, x, top, dt), y: rampTurn(p, turn.y, y, top, dt) }
  if (range && config.assist) {
    // The assist zone keeps its size on the screen, so a scope makes it narrower.
    const half = Math.tan((range.camera.fov * Math.PI) / 360)
    const margin = (Math.atan(half * 0.14) * 180) / Math.PI
    const by = assist.move(range.offsets(), turn, margin, onSight(), dt)
    range.rotate(by.x, by.y)
  } else range?.rotate(dt * turn.x, dt * turn.y)
  const map = layout(config.claw)
  const pressed = (i: number) => !!gp.buttons[i]?.pressed
  const once = (name: string, now: boolean, action: () => void) => {
    if (now && !down[name]) action()
    down[name] = now
  }
  setAim(pressed(map.aim))
  once('change', map.change.some(pressed), () => setLive(1 - live))
  once('weapon', pressed(map.weapon), changeWeapon)
  once('closer', pressed(map.closer), () => changeZoom(1))
  once('farther', pressed(map.farther), () => changeZoom(-1))
  once('fire', pressed(map.fire), shoot)
}
function frame(now: number) {
  const dt = Math.max(0, Math.min(0.08, (now - previous) / 1000))
  previous = now
  if (mode === 'pad') controller(dt)
  $('angle').hidden = !active || mode === 'pad'
  if (active) $('angle').textContent = '↻ ' + turned.toFixed(1) + '°'
  if (active && config.interval && now >= next) {
    range?.relocate(Math.floor(Math.random() * 4))
    next = now + 1000 * config.interval
  }
  // Nobody is looking at an idle range in a window without focus, so it barely draws.
  const resting = !active && !document.hasFocus() && now - drawn < 250
  if (resting) counted = 0
  else if (range && visible) {
    drawn = now
    const p = pair()[sides[live]]
    const { vertical, stretch } = screen(p)
    // Lower the sight during a swap, then bring it up again.
    const up = onSight() && range.avatar.ready()
    aim = Math.max(0, Math.min(1, aim + (up ? dt : -dt) / 0.18))
    const rifle = range.avatar.held() === 'rifle'
    const eased = aim * aim * (3 - 2 * aim)
    const scoped = rifle && aim > 0.86
    // The scope magnifies only once the eye is behind it.
    // Turning the zoom ring takes a moment, so the change is easy to follow.
    const goal = Math.log(sight().size)
    magnified = scoped ? goal + (magnified - goal) * Math.exp(-14 * dt) : goal
    const zoomed = Math.exp(magnified * (rifle ? Math.max(0, aim * 2 - 1) : eased))
    const angle = (Math.atan(Math.tan((vertical * Math.PI) / 360) / zoomed) * 360) / Math.PI
    range.draw(angle, stretch, dt, eased, scoped)
    $('field').classList.toggle('scoped', scoped)
    $('field').classList.toggle('sighted', aim > 0.5)
    $('field').classList.toggle('success', range.state.flash > 0)
    measure(now)
  } else counted = 0
  requestAnimationFrame(frame)
}
// Rendering pauses while the range is scrolled out of view.
let visible = true,
  drawn = 0
new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas)
let counted = 0,
  since = 0,
  slow = 0,
  quality = 1
function measure(now: number) {
  if (!counted++) {
    since = now
    return
  }
  const elapsed = now - since
  if (elapsed < 500) return
  const rate = ((counted - 1) * 1000) / elapsed
  $('fps').innerHTML = `<b>${Math.round(rate)}</b> FPS<span>${(1000 / rate).toFixed(1)} ${t.ms}</span>`
  counted = 1
  since = now
  // Two seconds below 50 FPS reduce the internal resolution by a step.
  slow = rate < 50 ? slow + 1 : 0
  if (slow >= 4 && quality > 0.5) {
    slow = 0
    quality -= 0.125
    range?.setQuality(quality)
    showSize()
  }
}
function share() {
  const { from, to } = pair()
  document.title = t.title(game(from.id).name, game(to.id).name)
  writeLink({ from: from.id, to: to.id })
}
function openLink() {
  const home = gameOf(kind()) ?? null
  const link =
    readLink(location.search, mode) ??
    (home ? { from: null, to: null, mode, sens: null, dpi: null } : null)
  if (!link) return
  // A page about one game starts with this game.
  link.from ??= home
  if (link.mode !== mode) {
    const query = new URLSearchParams(location.search)
    query.delete('mode')
    location.replace(address(lang, kindOf(link.mode)) + '?' + query)
    return
  }
  const data = pair()
  for (const side of sides) {
    const id = link[side]
    if (id && id !== data[side].id) data[side] = profile(id, data[side].dpi)
  }
  if (home && !link.to && data.to.id === data.from.id)
    data.to = profile(home === 'cs2' ? 'val' : 'cs2', data.to.dpi)
  const { min, max } = limits(data.from, mode)
  const menu = controllerMenu(data.from.id)
  if (link.from) {
    data.sens = mode === 'pad' ? menu!.x : initialSensitivity(data.from.id)
    data.y = menu?.y ?? data.y
  }
  if (link.sens !== null && link.sens >= min && link.sens <= max) data.sens = link.sens
  if (link.dpi) {
    data.from.dpi = data.to.dpi = link.dpi
    config.linked = true
  }
  if (mode === 'pad') data.to.auto = true
}
// The privacy page links here to change the decision.
const storageAsked = location.hash === '#storage'
if (storageAsked) history.replaceState(null, '', location.pathname + location.search)
openLink()
render()
// Ask once whether settings may be kept. The footer link brings the question back.
function askStorage() {
  const box = $('consent')
  box.innerHTML = `<h2>${t.storage}</h2><p>${t.storageText} <a href="${($('privacy') as HTMLAnchorElement).href}">${$('privacy').textContent}</a></p>
    <div><button id="keep">${t.storageYes}</button><button id="forget">${t.storageNo}</button></div>`
  box.setAttribute('aria-label', t.storageLink)
  box.hidden = false
  const close = (agree: boolean) => {
    decide(agree)
    save()
    store(langKey, lang)
    box.hidden = true
  }
  $('keep').onclick = () => close(true)
  $('forget').onclick = () => close(false)
}
$('storage').textContent = t.storageLink
$('storage').hidden = false
$('storage').onclick = () => {
  askStorage()
  $('keep').focus()
}
if (!answer() || storageAsked) askStorage()
if (storageAsked) $('keep').focus()
// The converter works first. The range starts once the page is idle and the range is near.
function whenIdle() {
  const wait = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200))
  wait(() => void loadRange(), { timeout: 1500 })
}
const near = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return
    near.disconnect()
    if (document.readyState === 'complete') whenIdle()
    else addEventListener('load', whenIdle, { once: true })
  },
  { rootMargin: '150px' },
)
near.observe(canvas)
requestAnimationFrame(frame)
new ResizeObserver(() =>
  document.documentElement.style.setProperty('--swap-y', $('from').offsetHeight + 'px'),
).observe($('from'))
