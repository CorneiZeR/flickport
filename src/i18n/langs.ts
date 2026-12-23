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
export const folder = (lang: Lang) => (lang === 'en' ? '' : lang + '/')
