import { gameKind, slugs, type GameKind } from '../slugs.ts'

// English lives at the root and is the fallback, the others get a folder each.
export const langs = {
  en: { name: 'English', tag: 'en', og: 'en_US' },
  ru: { name: 'Русский', tag: 'ru', og: 'ru_RU' },
  es: { name: 'Español', tag: 'es', og: 'es_ES' },
  de: { name: 'Deutsch', tag: 'de', og: 'de_DE' },
  fr: { name: 'Français', tag: 'fr', og: 'fr_FR' },
  zh: { name: '简体中文', tag: 'zh-CN', og: 'zh_CN' },
}
export type Lang = keyof typeof langs
export const codes = Object.keys(langs) as Lang[]
export const langKey = 'flickport.lang'
// The controller page is the same app that starts in controller mode.
export type Kind = 'main' | 'controller' | GameKind
export const kinds: Kind[] = ['main', 'controller', ...Object.keys(slugs).map(gameKind)]
// The kind of a page from its address.
export const kindAt = (path: string) =>
  kinds.find((kind) => kind !== 'main' && path.endsWith('/' + kind + '/')) ?? 'main'
export const folder = (lang: Lang, kind: Kind = 'main') =>
  (lang === 'en' ? '' : lang + '/') + (kind === 'main' ? '' : kind + '/')
// Relative path from a page back to the site root.
export const root = (lang: Lang, kind: Kind) =>
  '../'.repeat(folder(lang, kind).split('/').length - 1) || './'
