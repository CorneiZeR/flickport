import { adsLaw, adsValue, hasCoefficient } from './ads'
import {
  createElement,
  Mouse,
  Gamepad2,
  MessagesSquare,
  Settings2,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Expand,
  Shrink,
  Crosshair,
  Play,
  Pause,
  Search,
  X,
  Ruler,
  SlidersHorizontal,
  FolderOpen,
} from 'lucide'
import {
  zoneFactor,
  controllerMenu,
  isCod,
  curveMenuName,
  mouseLabel,
  mouseVertical,
  fovMatters,
  hasMouseCalibration,
  cameraMenu,
} from './menus'
import { gameFiles } from './import'
import { picker, t } from './i18n'
import {
  boostMax,
  game,
  games,
  hasBoost,
  hasZoomBoost,
  limits,
  canStretch,
  picture,
  resolutions,
  formatOf,
  sizeLimits,
  type Mode,
  type Profile,
  type Pair,
  type Match,
} from './model'
const icons = {
  Mouse,
  Gamepad2,
  MessagesSquare,
  Settings2,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Expand,
  Shrink,
  Crosshair,
  Play,
  Pause,
  Search,
  X,
  Ruler,
  SlidersHorizontal,
  FolderOpen,
}
export function icon(name: keyof typeof icons, size = 18) {
  const el = createElement(icons[name])
  el.setAttribute('width', String(size))
  el.setAttribute('height', String(size))
  el.setAttribute('stroke-width', '1.85')
  el.setAttribute('aria-hidden', 'true')
  return el.outerHTML
}
const logos = import.meta.glob<string>('./logos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
export function mark(id: string) {
  // The name is always printed next to the logo, so the image stays decorative.
  return `<img class="mark" src="${logos[`./logos/${id}.webp`]}" alt="" width="64" height="36" decoding="async">`
}
export const tabs = `
<nav class="tabs" aria-label="${t.device}"><a id="mouse">${icon('Mouse')}${t.mouse}</a><a id="pad">${icon('Gamepad2', 21)}${t.pad}</a></nav>
<button id="audio" class="square"></button>
${picker}`
export const page = `
<div id="status" hidden></div>
<section class="pair" aria-label="${t.games}">
  <article id="from"></article>
  <button id="swap" title="${t.swap}" aria-label="${t.swap}">${icon('ArrowLeftRight', 20)}</button>
  <article id="to"></article>
</section>
<label id="matching" hidden></label>
<div id="warnings" role="status" hidden></div>
<aside class="together">${icon('MessagesSquare', 19)}<p><b>${t.together}</b> ${t.togetherText}</p><a id="report" target="_blank" rel="noopener">${t.togetherLink}</a></aside>
<section id="range" aria-label="${t.range}">
  <div class="sim">
    <div id="field"><div id="monitor"></div><canvas id="canvas" aria-label="${t.canvas}"></canvas>
      <div class="hud">
        <div class="scope"><i></i><b></b></div>
        <div class="chip" id="fps" title="${t.fps}"><b>—</b> FPS</div>
        <button class="chip" id="size" title="${t.resolution}"></button>
        <div class="switch" role="group" aria-label="${t.whose}">
          <button id="live0"></button><kbd id="swapKey" title="${t.switchSettings}">E</kbd><button id="live1"></button>
        </div>
        <div class="tools">
          <button id="reset" title="${t.reset} (R)" aria-label="${t.reset}">${icon('RotateCcw', 18)}</button>
          <button id="settings" >${icon('Settings2', 19)}</button>
          <button id="targets" title="${t.rangeSettings}" aria-label="${t.rangeSettings}">${icon('SlidersHorizontal', 18)}</button>
          <button id="expand" title="${t.fullscreen}" aria-label="${t.fullscreen}">${icon('Expand', 18)}</button>
        </div>
        <div class="aim"></div><div class="hit"></div>
        <div class="live" id="live" aria-live="polite"></div>
        <div class="chip" id="angle" title="${t.turned}" hidden></div>
        <div class="chip turn" id="turn"></div>
        <div class="chip zoom" id="zoom" hidden></div>
      </div>
      <div class="loading" id="loading"><i></i>${t.loading}</div>
    </div>
    <div class="controls"><div id="tips"></div><button id="start" class="primary"></button>
    <div id="device"></div></div>
  </div>
</section>
<dialog id="modal"></dialog>
<div id="toast" role="status"></div>
`
type Help = keyof typeof t.help
// Settings that share an explanation.
const shared: Record<string, Help> = {
  a: 'point',
  b: 'point',
  ref: 'point',
  ref2: 'point',
  cmA: 'path',
  cmB: 'path',
  seconds: 'time',
  seconds2: 'time',
  zoomBoost: 'boost',
  zoomBoostY: 'boostY',
  zoomRamp: 'ramp',
}
// Stands after the control, so that the label still belongs to the control.
function help(name: string, key: string) {
  const id = shared[key] ?? key
  return id in t.help
    ? `<button type="button" class="help" data-help="${id}" data-name="${name}" aria-label="${name}: ${t.helpTitle}" title="${t.helpTitle}">?</button>`
    : ''
}
export function input(
  label: string,
  key: string,
  value: number,
  min: number,
  max: number,
  suffix = '',
  step = 'any',
  about = key,
) {
  return `<label>${label}<span class="input"><input type="number" title="${min} – ${max}" inputmode="decimal" data-key="${key}" value="${value}" step="${step}" min="${min}" max="${max}" required>${suffix ? '<em>' + suffix + '</em>' : ''}</span>${help(label, about)}</label>`
}
function output(label: string, id: string, suffix = '') {
  return `<label>${label}<span class="input result"><output id="${id}" aria-live="polite"></output>${suffix ? '<em>' + suffix + '</em>' : ''}<button type="button" class="copy" data-copy="${id}" aria-label="${t.copy}" title="${t.copy}">${icon('Copy', 17)}</button></span>${help(label, id === 'resultY' ? 'y' : 'sens')}</label>`
}
function choice(
  label: string,
  key: string,
  value: string,
  items: readonly (readonly [string, string])[],
) {
  return `<label>${label}<select data-key="${key}">${items.map(([id, text]) => `<option value="${id}" ${value === id ? 'selected' : ''}>${text}</option>`).join('')}</select>${help(label, key)}</label>`
}
function cameraInput(p: Profile) {
  const menu = cameraMenu(p.id)
  return menu ? input(t.fov, 'fov', p.fov, menu.min, menu.max, '°', '1') : ''
}
function curveInput(p: Profile) {
  const menu = controllerMenu(p.id)!
  if (!menu.curves.length) return ''
  return choice(
    p.id === 'r6' ? t.rotation : t.curve,
    'curve',
    p.curve,
    menu.curves.map((c) => [c, t.curves[c]] as const),
  )
}
function aiming(p: Profile, mode: Mode, from: boolean) {
  // Both settings change how far a sight zooms in, so they stay next to the multipliers.
  const view = isCod(p.id)
    ? `<div class="grid view">${cameraInput(p)}${choice(t.adsFov, 'adsFov', p.adsFov, [
        ['independent', t.independent],
        ['affected', t.affected],
      ])}</div>`
    : ''
  const law = adsLaw(p.id, mode)
  const all = law?.overall
    ? `<div class="grid view">${input(t.zoomAll, 'zoomAll', p.zoomAll, law.min, law.max, law.scale === 100 ? '%' : '')}</div>`
    : ''
  const scaling = law?.focal
    ? `<div class="grid view">${choice(t.focal, 'focal', String(p.focal), [
        ['true', t.on],
        ['false', t.off],
      ])}</div>`
    : ''
  if (!law) return `<div class="ads"><h3>${t.ads}</h3><p>${t.adsNone}</p>${view}</div>`
  const names: Record<string, string> = { ads: 'ADS', zoom: t.adsZoom, scoped: t.adsScoped }
  const cells = law.keys.map(({ key, label, min, max }) => {
    const text = law.keys.length < 3 && names[key] ? names[key] : label
    return from
      ? `<label title="${label}">${text}<span class="input"><input type="number" inputmode="decimal" data-ads="${key}" value="${adsValue(p, law, key)}" step="any" min="${min}" max="${max}" required></span></label>`
      : `<label title="${label}">${text}<span class="input result"><output data-out="${key}"></output></span></label>`
  })
  return `<div class="ads"><h3>${t.ads}${help(t.ads, 'ads')}</h3><div class="zooms">${cells.join('')}</div>${all}${view}${scaling}</div>`
}
// Resolution and scaling of one game, shown in the settings of the range.
export function pictureInput(p: Profile, side: string, own: boolean) {
  const { width, height, narrow } = picture(p)
  const format = formatOf(p.resolution)
  const button = (key: string, value: string, text: string, on: boolean, off = false) =>
    `<button type="button" data-picture="${key}" value="${value}" aria-pressed="${on}" ${off ? 'disabled' : ''}>${text}</button>`
  const row = (label: string, key: string, buttons: string[]) =>
    `<div class="row ${key}" role="group" aria-label="${label}"><span>${label}</span><div class="pills">${buttons.join('')}</div></div>`
  const number = (key: 'width' | 'height', label: string, value: number) =>
    `<span class="input"><input type="number" inputmode="numeric" data-size="${key}" aria-label="${label}" value="${value}" min="${sizeLimits[key][0]}" max="${sizeLimits[key][1]}" step="1" required></span>`
  const list = resolutions[format] ?? []
  return `<fieldset class="picture" data-side="${side}"><legend>${game(p.id).name}</legend>
    ${row(
      t.format,
      'formats',
      Object.keys(resolutions).map((f) => button('format', f, f, f === format)),
    )}
    ${row(t.resolution, 'sizes', [
      ...list.map((r) => button('resolution', r, r.replace('x', ' × '), !own && r === p.resolution)),
      button('own', '', t.own, own),
    ])}
    ${own ? `<div class="own">${number('width', t.width, width)}<i>×</i>${number('height', t.height, height)}</div>` : ''}
    ${row(t.scaling, 'scale', [
      button('bars', 'false', narrow ? t.stretched : t.wholeScreen, !narrow || !p.bars, !narrow),
      button('bars', 'true', t.bars, narrow && p.bars, !narrow),
    ])}
    <p class="hint">${narrow && !p.bars && !canStretch(p.id) ? t.noStretch : ''}</p></fieldset>`
}
// What stays equal when the two games show a different field of view.
export const matching = (value: Match) =>
  `${choice(t.matchTitle, 'match', value, [
    ['turn', t.matchTurn],
    ['view', t.matchView],
  ]).replace(/^<label>|<\/label>$/g, '')}`
export function card(side: 'from' | 'to', pair: Pair, mode: Mode, advanced: boolean) {
  const p = pair[side],
    g = game(p.id),
    from = side === 'from',
    mouse = mode === 'mouse'
  const { min, max, step } = limits(p, mode)
  const menu = controllerMenu(p.id)
  const bf = p.id.startsWith('bf')
  const pct = (bf && (!mouse || p.id !== 'bf3')) || p.id === 'fn'
  const sensitivity = (text: string, y = false) =>
    from
      ? input(
          text,
          y ? 'y' : 'sens',
          y ? pair.y : pair.sens,
          min,
          max,
          pct ? '%' : '',
          mouse && step < 1 ? 'any' : String(step),
        )
      : output(text, y ? 'resultY' : 'result', pct ? '%' : '')
  const label =
    p.id === 'bf3' && mouse
      ? t.profileSens
      : p.id === 'bf3'
        ? t.joystickSens
        : bf
          ? t.infantrySens
          : p.id === 'finals'
            ? t.lookSens
            : t.sens
  const curve = mouse ? '' : curveInput(p)
  const showCamera = mouse && fovMatters(p.id)
  const fields = mouse
    ? [
        sensitivity(label),
        input(t.dpi, 'dpi', p.dpi, 1, 100000, '', '1'),
        showCamera ? cameraInput(p) : '',
      ]
    : [
        menu?.axes ? sensitivity(t.horizontal) : sensitivity(bf ? label : t.lookSens),
        menu?.axes ? sensitivity(t.vertical, true) : '',
        curve,
      ]
  const zones = !from && !mouse && menu?.zone !== 'none' ? '<div class="zones" id="zones"></div>' : ''
  const vertical = !from && mouse && mouseVertical(p.id) ? '<div class="zones" id="mouseY"></div>' : ''
  return `<div class="eyebrow"><i></i>${from ? t.from : t.to}</div>
    <button class="select" data-pick="${side}">${mark(p.id)}<span>${g.name}</span>${icon('ChevronDown', 19)}</button>
    <div class="fields count-${fields.filter(Boolean).length} ${mouse ? '' : 'sticks'}">${fields.join('')}</div>
    ${from && gameFiles(p.id, mode) ? `<button class="load" data-load>${icon('FolderOpen', 16)}${t.load.title}</button>` : ''}
    ${zones}${vertical}${aiming(p, mode, from)}
    <div class="meta"><span>${icon(mouse ? 'Ruler' : 'RotateCcw', 16)}<b id="${side}Distance"></b>${mouse ? t.cmTurn : t.sTurn}</span>
      <button data-advanced="${side}" aria-expanded="${advanced}">${t.more} ${icon(advanced ? 'ChevronUp' : 'ChevronDown', 16)}</button></div>
    ${advanced ? options(p, mode, side, pair.sens) : ''}`
}
function note(id: string) {
  const notes: Record<string, string | undefined> = t.notes
  const bf = id.startsWith('bf')
  const texts = [
    notes[id] ?? (bf ? t.notes.bf : ''),
    isCod(id) && id !== 'bo4' ? t.notes.cod : bf && id !== 'bf3' ? t.notes.uni : '',
  ]
  return texts.map((text) => text && `<p>${text}</p>`).join('')
}
type Zone = {
  label: string
  key: 'inner' | 'outer' | 'axial'
  min: number
  max: number
  suffix: string
  step: string
}
// Stick thresholds in the order and with the names of the game menu.
export function zones(p: Profile): Zone[] {
  const zone = (label: string, key: Zone['key'], min: number, max: number, suffix = '', step = '1') => ({
    label,
    key,
    min,
    max,
    suffix,
    step,
  })
  switch (controllerMenu(p.id)!.zone) {
    case 'decimal':
      return [
        zone(t.stickMin, 'inner', 0, 0.99, '', '0.01'),
        zone(t.stickMax, 'outer', 0.01, 1, '', '0.01'),
      ]
    case 'threshold':
      return [zone(t.stickMin, 'inner', 0, 50), zone(t.stickMax, 'outer', 1, 100)]
    case 'dice':
      return [
        zone(t.centerDead, 'inner', 0, 95, '%'),
        zone(t.axialDead, 'axial', 0, 95, '%'),
        zone(t.maxInput, 'outer', 1, 100, '%'),
      ]
    case 'finals':
      return [zone(t.innerDead, 'inner', 0, 95)]
    case 'percent':
      return [zone(t.rightDead, 'inner', 0, 95, '%')]
    default:
      return []
  }
}
function options(p: Profile, mode: Mode, side: string, sens: number) {
  const g = game(p.id)
  const field = (
    label: string,
    key: keyof Profile,
    min: number,
    max: number,
    suffix = '',
    step = '1',
    about: string = key,
  ) => input(label, key, (p[key] as number) / zoneFactor(p, key), min, max, suffix, step, about)
  const bf = p.id.startsWith('bf')
  const coefficient = hasCoefficient(p.id, mode)
    ? field(t.coefficient, 'coefficient', 0, bf ? 500 : 5, '', bf ? '1' : '0.01')
    : ''
  const camera = (isCod(p.id) ? '' : cameraInput(p)) + coefficient
  if (mode === 'mouse') {
    const cod = hasMouseCalibration(p.id)
    const y = mouseVertical(p.id)
    // The second axis of the target game is a result and is shown under the sensitivity.
    const axis =
      y && side === 'from'
        ? input(
            y.kind === 'axis' ? t.mouseY : t.mouseYRatio,
            'vertical',
            Number((p.vertical * (y.kind === 'axis' ? sens : y.scale)).toFixed(4)),
            y.kind === 'axis' ? g.min : y.min,
            y.kind === 'axis' ? g.max : y.max,
          )
        : ''
    return `<div class="extra">
      <p class="menu-name">${mouseLabel(p.id)}</p>
      ${note(p.id)}
      <div class="grid">${fovMatters(p.id) ? coefficient : camera}${
        p.id === 'r6' ? field(t.unit, 'unit', 0.000001, 1, '', 'any') : ''
      }${axis}${p.id === 'delta' ? field(t.mouseX, 'horizontal', 0.01, 6, '', '0.01') : ''}
        ${
          cod
            ? field(t.accel, 'accel', 0, 10, '', '0.01') +
              field(t.filtering, 'filtering', 0, 10) +
              (p.id === 'bo4'
                ? ''
                : choice(t.smoothing, 'smoothing', String(p.smoothing), [
                    ['false', t.off],
                    ['true', t.on],
                  ]))
            : ''
        }
      </div>
      ${cod ? `<p>${t.processing}</p>` : ''}
      ${calibration(p, mode)}
    </div>`
  }
  const m = controllerMenu(p.id)!
  const zone = zones(p)
    .map((z) => field(z.label, z.key, z.min, z.max, z.suffix, z.step))
    .join('')
  const accel =
    m.acceleration === 'dice'
      ? field(p.id === 'bf1' || p.id === 'bfV' ? t.stickAccel : t.sideAccel, 'acceleration', 0, 100, '%')
      : hasBoost(p.id)
        ? (m.acceleration === 'finals'
            ? field(t.lookAccel, 'acceleration', 0, 100, '%', '1', 'lookAccel')
            : '') +
          field(t.boost, 'boost', 0, boostMax(p.id), p.id === 'fn' ? '%' : '') +
          field(t.boostY, 'boostY', 0, boostMax(p.id), p.id === 'fn' ? '%' : '') +
          field(t.ramp, 'ramp', 0, 5, t.s, p.id === 'fn' ? '0.01' : '0.1') +
          (hasZoomBoost(p.id)
            ? field(t.zoomBoost, 'zoomBoost', 0, boostMax(p.id)) +
              field(t.zoomBoostY, 'zoomBoostY', 0, boostMax(p.id)) +
              field(t.zoomRamp, 'zoomRamp', 0, 5, t.s, '0.1')
            : '')
        : ''
  // The target ratio is a result and is shown with the other hints.
  const ratio = m.ratio && side === 'from' ? field(t.ratio, 'ratio', 1, 100, '%', '0.1') : ''
  return `<div class="extra">
    <p class="menu-name">${m.label}${m.curves.length ? ' · ' + curveMenuName(p.id) : ''}</p>
    <div class="grid">${zone}${ratio}${accel}${camera}</div>
    <div class="graph"><svg viewBox="0 0 240 80" aria-label="${t.graph}">
    <path d="M0 40h240M60 0v80M120 0v80M180 0v80M0 80L240 0" fill="none" stroke="#363a41"/>
    <path id="curve-${side}" fill="none" stroke="#bef64b" stroke-width="2"/>
    <circle id="point-${side}" cx="0" cy="80" r="4" fill="white"/></svg>
    <span>${t.rightStick}<b id="raw-${side}">0%</b>${t.response}<b id="out-${side}">0%</b></span></div>
    <p>${t.graphNote} ${m.curves.length ? '' : t.fixedNote}</p>
    ${side === 'to' && (zone || accel || m.curves.length) ? `<div class="match"><button class="sync" id="sync">${p.auto ? t.autoOn : t.autoOff}</button>${help(t.autoOff, 'auto')}</div>` : ''}
    ${calibration(p, mode)}
  </div>`
}
function calibration(p: Profile, mode: Mode) {
  const mouse = mode === 'mouse',
    enabled = mouse ? p.measured : p.timed
  const { min, max, step } = limits(p, mode)
  const sens = (label: string, key: 'a' | 'b' | 'ref' | 'ref2') =>
    input(label, key, p[key], min, max, '', mouse ? 'any' : String(step))
  return `<div class="measure"><label class="toggle"><input data-key="${mouse ? 'measured' : 'timed'}" type="checkbox" ${enabled ? 'checked' : ''}>${t.measure}${help(t.measure, 'measure')}</label>
    ${
      enabled
        ? mouse
          ? `<p>${t.measureMouse}</p>
    <div class="grid">${sens(t.sensN(1), 'a')}${input(t.pathN(1), 'cmA', p.cmA, 0.01, 10000, t.cm)}${sens(t.sensN(2), 'b')}${input(t.pathN(2), 'cmB', p.cmB, 0.01, 10000, t.cm)}</div>`
          : `<p>${t.measurePad}</p>
     <div class="grid">${sens(t.sens, 'ref')}${input(t.turnTime, 'seconds', p.seconds, 0.05, 120, t.s)}${p.second ? sens(t.sensN(2), 'ref2') + input(t.turnTime2, 'seconds2', p.seconds2, 0.05, 120, t.s) : ''}</div>
     <label class="toggle"><input data-key="second" type="checkbox" ${p.second ? 'checked' : ''}>${t.second}${help(t.second, 'second')}</label>`
        : ''
    }
  </div>`
}
// Search terms in any interface language.
const aliases: Record<string, string> = {
  cs2: 'кс2 counter strike контр страйк 反恐精英',
  csgo: 'ксго 反恐精英',
  cs16: 'кс 1.6 cs 1.6 контр страйк counter strike 反恐精英',
  val: 'валорант 无畏契约 瓦罗兰特',
  apex: 'апекс 英雄',
  fn: 'фортнайт 堡垒之夜',
  ow: 'овервотч overwatch 2 ow2 守望先锋',
  r6: 'осада сидж siege радуга 彩虹六号 围攻',
  tarkov: 'тарков 塔科夫',
  pubg: 'пубг пабг 绝地求生',
  destiny: 'дестини 命运',
  rust: 'раст 腐蚀',
  rivals: 'марвел ривалс 漫威争锋',
  deadlock: 'дедлок',
  delta: 'дельта форс 三角洲行动',
  arc: 'арк рейдерс',
  hunt: 'хант 猎杀对决',
  halo: 'хало 光环',
  marathon: 'марафон',
  wardogs: 'вардогс',
  titanfall: 'титанфол 泰坦陨落',
  sandstorm: 'инсургенси 叛乱 沙漠风暴',
  tf2: 'тф2 军团要塞',
  finals: 'файналс 最终决战',
  bf6: 'бф6',
  bfV: 'battlefield 5',
  mw: 'mw1 modern warfare 1',
  mw2: 'modern warfare 2',
  mw3: 'modern warfare 3',
  wz: 'cod warzone варзон 战区',
}
const series = (id: string) =>
  isCod(id) ? 'колда калл оф дьюти 使命召唤' : id.startsWith('bf') ? 'батлфилд батла 战地' : ''
export function gameList(query: string, current: string, mode: Mode) {
  const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  return (
    games
      .filter((g) => mode === 'mouse' || controllerMenu(g.id))
      .filter((g) =>
        clean(
          g.name +
            ' ' +
            g.id +
            ' ' +
            g.tag +
            ' ' +
            g.name.replace('Call of Duty:', 'cod').replace('Battlefield V', 'bf5') +
            ' ' +
            (aliases[g.id] ?? '') +
            ' ' +
            series(g.id),
        ).includes(clean(query)),
      )
      .map(
        (g) =>
          `<button data-game="${g.id}">${mark(g.id)}${g.name}${g.id === current ? icon('Check') : ''}</button>`,
      )
      .join('') || `<p>${t.notFound}</p>`
  )
}
