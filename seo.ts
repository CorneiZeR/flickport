import { codes, folder, langKey, langs, root, type Kind, type Lang } from './src/i18n/langs.ts'
import en from './src/i18n/page/en.ts'
import ru from './src/i18n/page/ru.ts'
import es from './src/i18n/page/es.ts'
import de from './src/i18n/page/de.ts'
import fr from './src/i18n/page/fr.ts'
import zh from './src/i18n/page/zh.ts'
import uiEn from './src/i18n/ui/en.ts'
import uiRu from './src/i18n/ui/ru.ts'
import uiEs from './src/i18n/ui/es.ts'
import uiDe from './src/i18n/ui/de.ts'
import uiFr from './src/i18n/ui/fr.ts'
import uiZh from './src/i18n/ui/zh.ts'
import { controllerMenu } from './src/menus.ts'
import {
  conversion,
  game,
  initialSensitivity,
  limits,
  matchControls,
  padTrust,
  profile,
} from './src/model.ts'

export const pages = { en, ru, es, de, fr, zh }
const ui = { en: uiEn, ru: uiRu, es: uiEs, de: uiDe, fr: uiFr, zh: uiZh }
import { privacy, updated } from './src/i18n/privacy.ts'
export type Site = { url: string; repo: string; tribute: string }

// Static, crawlable content. Numbers come from the same model as the converter,
// so the page and the calculator cannot disagree.
const pairs = [
  ['cs2', 'val'],
  ['val', 'cs2'],
  ['cs2', 'apex'],
  ['cs2', 'wz'],
  ['cs2', 'fn'],
  ['cs2', 'ow'],
  ['cs2', 'r6'],
  ['cs2', 'bf6'],
  ['val', 'apex'],
  ['val', 'ow'],
  ['val', 'fn'],
  ['val', 'r6'],
  ['apex', 'wz'],
  ['apex', 'val'],
  ['wz', 'bf6'],
  ['wz', 'bo7'],
  ['bf6', 'wz'],
  ['fn', 'val'],
  ['ow', 'val'],
  ['r6', 'val'],
  ['cs2', 'finals'],
  ['cs2', 'rivals'],
  ['cs2', 'deadlock'],
  ['cs2', 'tarkov'],
] as const
const padPairs = [
  ['mw3', 'wz'],
  ['mw2', 'bo6'],
  ['mw3', 'bo7'],
  ['apex', 'wz'],
  ['wz', 'apex'],
  ['ow', 'apex'],
  ['wz', 'bo7'],
  ['wz', 'bf6'],
  ['wz', 'fn'],
  ['apex', 'fn'],
  ['fn', 'r6'],
  ['wz', 'finals'],
] as const
const morePadPairs = [
  ['mw2', 'wz'],
  ['mw', 'wz'],
  ['mw3', 'bo6'],
  ['bo6', 'bo7'],
  ['bo7', 'wz'],
  ['wz', 'mw4'],
  ['apex', 'bo7'],
  ['ow', 'wz'],
  ['bf6', 'wz'],
  ['fn', 'wz'],
  ['wz', 'arc'],
  ['wz', 'destiny'],
] as const
const short = (id: string) => game(id).name.replace('Call of Duty: ', '')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const questions = (title: string, faq: string[][]) => `<h2>${escape(title)}</h2>
        <div class="faq">${faq.map(([q, a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>`

function content(lang: Lang, kind: Kind) {
  const p = pages[lang]
  if (kind === 'controller')
    return `<section class="seo" aria-labelledby="pairs-title">
        <h2 id="pairs-title">${escape(p.padPairs)}</h2>
        <p class="pairs-note">${escape(p.padNote)}</p>
        <ul class="pairs">${[...padPairs, ...morePadPairs].map((pair) => padItem(pair, '')).join('')}</ul>
        ${questions(p.questions, p.controller.faq)}
      </section>`
  const items = pairs.map(([from, to]) => {
    const sens = initialSensitivity(from)
    const { result } = conversion({ from: profile(from), to: profile(to), sens, y: 1 }, 'mouse')
    return `<li><a href="?from=${from}&amp;to=${to}"><span>${short(from)} → ${short(to)}</span><b>${sens} → ${result}</b></a></li>`
  })
  return `<section class="seo" aria-labelledby="pairs-title">
        <h2 id="pairs-title">${escape(p.pairs)}</h2>
        <ul class="pairs">${items.join('')}</ul>
        <h2>${escape(p.padPairs)}</h2>
        <p class="pairs-note">${escape(p.padNote)}</p>
        <ul class="pairs">${padPairs.map((pair) => padItem(pair, 'controller/')).join('')}</ul>
        ${questions(p.questions, p.faq)}
      </section>`
}
// The same starting values as the page opened by the link.
function padItem([from, to]: readonly [string, string], path: string) {
  const { x, y } = controllerMenu(from)!
  const pair = { from: profile(from), to: profile(to), sens: x, y }
  matchControls(pair.from, pair.to)
  const { result } = conversion(pair, 'pad')
  const known = padTrust(pair.from, x) !== 'unknown' && padTrust(pair.to, result) !== 'unknown'
  const show = (n: number, p: typeof pair.from) =>
    limits(p, 'pad').step === 0.01 ? n.toFixed(2) : String(n)
  const value = known ? `<b>${show(x, pair.from)} → ${show(result, pair.to)}</b>` : ''
  return `<li><a href="${path}?from=${from}&amp;to=${to}"><span>${short(from)} → ${short(to)}</span>${value}</a></li>`
}
function structuredData(lang: Lang, kind: Kind, url: string) {
  const p = pages[lang]
  const { faq } = kind === 'main' ? p : p.controller
  const graph = [
    {
      '@type': 'WebApplication',
      name: 'Flickport',
      url,
      inLanguage: langs[lang].tag,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript. WebGL 2 for the 3D range.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: kind === 'main' ? p.about : p.controller.tagline,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  return `<script type="application/ld+json">${json.replaceAll('<', '\\u003c')}</script>`
}
// The first visit to an English page follows the browser language. A language
// picked by hand wins afterwards. Folder pages never redirect, and neither do
// moves within the site, so the choice holds even when nothing is stored.
const detect = (
  kind: Kind,
) => `<script>(function(){if(document.referrer.indexOf(new URL('${root('en', kind)}',location.href).href)===0)return;var c=${JSON.stringify(codes)},l=null;try{l=localStorage.getItem('${langKey}')}catch(e){}
if(c.indexOf(l)<0){l='en';var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var k=String(n[i]).slice(0,2).toLowerCase();if(c.indexOf(k)>=0){l=k;break}}}
if(l!=='en')location.replace('${root('en', kind)}'+l+'/${folder('en', kind)}'+location.search+location.hash)})()</script>`

function head(lang: Lang, kind: Kind, site: Site) {
  const p = kind === 'main' ? pages[lang] : pages[lang].controller
  const url = site.url + folder(lang, kind)
  const text = (name: string, value: string) => `<meta ${name} content="${escape(value)}" />`
  return [
    lang === 'en' ? detect(kind) : '',
    `<title>${escape(p.title)}</title>`,
    text('name="description"', p.description),
    `<link rel="canonical" href="${url}" />`,
    ...codes.map(
      (c) => `<link rel="alternate" hreflang="${langs[c].tag}" href="${site.url + folder(c, kind)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${site.url + folder('en', kind)}" />`,
    text('property="og:type"', 'website'),
    text('property="og:site_name"', 'Flickport'),
    text('property="og:locale"', langs[lang].og),
    text('property="og:url"', url),
    text('property="og:title"', p.title),
    text('property="og:description"', p.tagline),
    text('property="og:image"', site.url + 'og.png'),
    text('property="og:image:width"', '1200'),
    text('property="og:image:height"', '630'),
    text('name="twitter:card"', 'summary_large_image'),
    structuredData(lang, kind, url),
  ]
    .filter(Boolean)
    .join('\n    ')
}
function links(lang: Lang, site: Site) {
  const p = pages[lang]
  const stroke =
    'viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
  const github =
    '<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.35-1.01.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>'
  const items = [
    [site.repo, github, p.source],
    [
      site.repo + '/issues/new/choose',
      `<svg ${stroke}><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>`,
      p.report,
    ],
    [
      site.repo + '/discussions',
      `<svg ${stroke}><path d="M20 15a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/></svg>`,
      p.discuss,
    ],
  ]
  const list = items.map(
    ([href, svg, label]) =>
      `<a href="${escape(href)}" target="_blank" rel="noopener">${svg}${escape(label)}</a>`,
  )
  return `<nav class="project" aria-label="${escape(p.nav)}">${list.join('')}</nav>`
}
// Stays in the corner of every page, above the expanded range too.
function support(lang: Lang, site: Site) {
  if (!site.tribute) return ''
  return `<a id="support" href="${escape(site.tribute)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1Z"/></svg>${escape(pages[lang].support)}</a>`
}
// The script adds icons later. The links also work without it.
function tabs(lang: Lang, kind: Kind) {
  const t = ui[lang]
  const link = (to: Kind, label: string) =>
    `<a href="${root(lang, kind) + folder(lang, to)}"${to === kind ? ' aria-current="page"' : ''}>${escape(label)}</a>`
  return `<nav class="tabs" aria-label="${escape(t.device)}">${link('main', t.mouse)}${link('controller', t.pad)}</nav>`
}
export function render(html: string, lang: Lang, kind: Kind, site: Site) {
  const p = pages[lang]
  const fill: Record<string, string> = {
    '%lang%': langs[lang].tag,
    '%kind%': kind,
    '%h1%': escape(kind === 'main' ? p.h1 : p.controller.h1),
    '%boot%': escape(p.boot),
    '%noscript%': escape(p.noscript),
    '%legal%': escape(p.legal),
    '%privacy%': escape(privacy[lang].h1),
    '%privacyUrl%': root(lang, kind) + privacyPath(lang),
    '<!--head-->': head(lang, kind, site),
    '<!--seo-->': content(lang, kind),
    '<!--tabs-->': tabs(lang, kind),
    '<!--links-->': links(lang, site),
    '<!--support-->': support(lang, site),
  }
  for (const [key, value] of Object.entries(fill)) html = html.replaceAll(key, () => value)
  // Pages in folders reach shared files through the site root.
  return html.replace(/(href|src)="\.\//g, '$1="' + root(lang, kind))
}

export const privacyPath = (lang: Lang) => folder(lang) + 'privacy/'
// A plain page built from the same template, without the app and its scripts.
export function renderPrivacy(html: string, lang: Lang, site: Site) {
  const p = privacy[lang]
  const up = '../'.repeat(privacyPath(lang).split('/').length - 1)
  const home = up + folder(lang)
  const url = site.url + privacyPath(lang)
  const targets: Record<string, string> = {
    storage: home + '#storage',
    pages:
      'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection',
    github: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
    issues: site.repo + '/issues',
  }
  const linked = (text: string) =>
    escape(text).replace(/\[(.+?)\]\((\w+)\)/g, (_, label: string, name: string) => {
      if (!targets[name]) throw new Error('Unknown link on the privacy page: ' + name)
      return `<a href="${escape(targets[name])}">${label}</a>`
    })
  const date = new Date(updated).toLocaleDateString(langs[lang].tag, {
    dateStyle: 'long',
    timeZone: 'UTC',
  })
  const meta = [
    `<title>${escape(p.title)}</title>`,
    `<meta name="description" content="${escape(p.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...codes.map(
      (c) => `<link rel="alternate" hreflang="${langs[c].tag}" href="${site.url + privacyPath(c)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${site.url + privacyPath('en')}" />`,
  ]
  const main = `<main class="wrap policy">
      <a class="back" href="${home}">← ${escape(p.back)}</a>
      <h1>${escape(p.h1)}</h1>
      <p class="updated">${escape(p.date)}: <time datetime="${updated}">${date}</time></p>
      ${p.sections.map(([heading, ...text]) => `<h2>${escape(heading)}</h2>${text.map((x) => `<p>${linked(x)}</p>`).join('')}`).join('\n      ')}
      <nav aria-label="${escape(p.languages)}">${codes
        .map(
          (c) =>
            `<a href="${up + privacyPath(c)}" lang="${langs[c].tag}" hreflang="${langs[c].tag}"${c === lang ? ' aria-current="page"' : ''}>${langs[c].name}</a>`,
        )
        .join('')}</nav>
    </main>
    <div class="wrap"><!--links--></div>`
  const fill: Record<string, string> = {
    '%lang%': langs[lang].tag,
    ' data-kind="%kind%"': '',
    '%legal%': escape(pages[lang].legal),
    '%privacy%': escape(p.h1),
    '%privacyUrl%': './',
    '<!--head-->': meta.join('\n    '),
    '<!--links-->': links(lang, site),
    '<!--support-->': support(lang, site),
  }
  html = html
    .replace(/<main[\s\S]*<\/main>/, () => main)
    .replace(/\s*<section id="consent"[\s\S]*?<\/section>/, '')
    .replace(/\s*<button id="storage"[\s\S]*?<\/button>/, '')
    .replace(/\s*<script type="module"[\s\S]*?<\/script>/g, '')
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    // Shared files first, so that links filled in below keep their own paths.
    .replace(/(href|src)="\.\//g, '$1="' + up)
  for (const [key, value] of Object.entries(fill)) html = html.replaceAll(key, () => value)
  return html
}
