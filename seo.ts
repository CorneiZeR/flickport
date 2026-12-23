import { codes, folder, langKey, langs, type Lang } from './src/i18n/langs.ts'
import en from './src/i18n/page/en.ts'
import ru from './src/i18n/page/ru.ts'
import es from './src/i18n/page/es.ts'
import de from './src/i18n/page/de.ts'
import fr from './src/i18n/page/fr.ts'
import zh from './src/i18n/page/zh.ts'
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
const short = (id: string) => game(id).name.replace('Call of Duty: ', '')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function content(lang: Lang) {
  const p = pages[lang]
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
        <ul class="pairs">${padPairs.map(padItem).join('')}</ul>
        <h2>${escape(p.questions)}</h2>
        <div class="faq">${p.faq.map(([q, a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>
      </section>`
}
// The same starting values as the page opened by the link.
function padItem([from, to]: readonly [string, string]) {
  const { x, y } = controllerMenu(from)!
  const pair = { from: profile(from), to: profile(to), sens: x, y }
  matchControls(pair.from, pair.to)
  const { result } = conversion(pair, 'pad')
  const known = padTrust(pair.from, x) !== 'unknown' && padTrust(pair.to, result) !== 'unknown'
  const show = (n: number, p: typeof pair.from) =>
    limits(p, 'pad').step === 0.01 ? n.toFixed(2) : String(n)
  const value = known ? `<b>${show(x, pair.from)} → ${show(result, pair.to)}</b>` : ''
  return `<li><a href="?from=${from}&amp;to=${to}&amp;mode=pad"><span>${short(from)} → ${short(to)}</span>${value}</a></li>`
}
function structuredData(lang: Lang, url: string) {
  const p = pages[lang]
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
      description: p.about,
    },
    {
      '@type': 'FAQPage',
      mainEntity: p.faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  return `<script type="application/ld+json">${json.replaceAll('<', '\\u003c')}</script>`
}
// The first visit to the root page follows the browser language. A language
// picked by hand wins afterwards. Folder pages never redirect.
const detect = `<script>(function(){var c=${JSON.stringify(codes)},l=null;try{l=localStorage.getItem('${langKey}')}catch(e){}
if(c.indexOf(l)<0){l='en';var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var k=String(n[i]).slice(0,2).toLowerCase();if(c.indexOf(k)>=0){l=k;break}}}
if(l!=='en')location.replace('./'+l+'/'+location.search+location.hash)})()</script>`

function head(lang: Lang, site: Site) {
  const p = pages[lang]
  const url = site.url + folder(lang)
  const text = (name: string, value: string) => `<meta ${name} content="${escape(value)}" />`
  return [
    lang === 'en' ? detect : '',
    `<title>${escape(p.title)}</title>`,
    text('name="description"', p.description),
    `<link rel="canonical" href="${url}" />`,
    ...codes.map(
      (c) => `<link rel="alternate" hreflang="${langs[c].tag}" href="${site.url + folder(c)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${site.url}" />`,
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
    structuredData(lang, url),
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
    [
      site.tribute,
      `<svg ${stroke}><path d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1Z"/></svg>`,
      p.support,
    ],
  ]
  return items
    .filter(([href]) => href)
    .map(
      ([href, svg, label]) =>
        `<a href="${escape(href)}" target="_blank" rel="noopener">${svg}${escape(label)}</a>`,
    )
    .join('\n        ')
}
export function render(html: string, lang: Lang, site: Site) {
  const p = pages[lang]
  const fill: Record<string, string> = {
    '%lang%': langs[lang].tag,
    '%h1%': escape(p.h1),
    '%boot%': escape(p.boot),
    '%noscript%': escape(p.noscript),
    '%nav%': escape(p.nav),
    '%legal%': escape(p.legal),
    '<!--head-->': head(lang, site),
    '<!--seo-->': content(lang),
    '<!--links-->': links(lang, site),
  }
  for (const [key, value] of Object.entries(fill)) html = html.replaceAll(key, () => value)
  // Pages in a language folder reach shared files one level up.
  return lang === 'en' ? html : html.replace(/(href|src)="\.\//g, '$1="../')
}
