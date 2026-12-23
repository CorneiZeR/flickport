import { codes, folder, langKey, langs, root, type Kind, type Lang } from './langs'
import type { Ui } from './ui/en'

const load: Record<Lang, () => Promise<{ default: Ui }>> = {
  en: () => import('./ui/en'),
  ru: () => import('./ui/ru'),
  es: () => import('./ui/es'),
  de: () => import('./ui/de'),
  fr: () => import('./ui/fr'),
  zh: () => import('./ui/zh'),
}
// The page itself defines the language. The root page redirects on first visit.
const page = document.documentElement.lang.slice(0, 2) as Lang
export const lang: Lang = codes.includes(page) ? page : 'en'
// Changes without a reload when the visitor switches between mouse and controller.
export const kind = (): Kind =>
  document.documentElement.dataset.kind === 'controller' ? 'controller' : 'main'
// Relative address of a page from the current one.
export const address = (nextLang: Lang, nextKind: Kind) =>
  root(lang, kind()) + folder(nextLang, nextKind)
export const t = (await load[lang]()).default

export const picker = `<select id="lang" class="square" aria-label="${t.language}" title="${t.language}">${codes
  .map(
    (code) => `<option value="${code}" ${code === lang ? 'selected' : ''}>${langs[code].name}</option>`,
  )
  .join('')}</select>`

export function openLanguage(next: Lang) {
  try {
    localStorage.setItem(langKey, next)
  } catch {
    /* Without storage the choice lasts for this page only. */
  }
  location.href = address(next, kind()) + location.search
}
