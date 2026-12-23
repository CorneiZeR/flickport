import { langKey } from './i18n/langs'

// Nothing is written to the browser before the visitor agrees. The answer itself
// is the only thing kept after a refusal, so the question is not asked again.
const key = 'flickport.storage'
export const settingsKey = 'flickport.v1'

export function answer(): 'yes' | 'no' | null {
  try {
    const value = localStorage.getItem(key)
    return value === 'yes' || value === 'no' ? value : null
  } catch {
    return 'no'
  }
}
export function decide(agree: boolean) {
  try {
    localStorage.setItem(key, agree ? 'yes' : 'no')
    if (!agree) for (const name of [settingsKey, langKey]) localStorage.removeItem(name)
  } catch {
    /* The browser blocks storage, so there is nothing to keep. */
  }
}
export function store(name: string, value: string) {
  if (answer() !== 'yes') return
  try {
    localStorage.setItem(name, value)
  } catch {
    /* Storage is full or blocked. The page works without it. */
  }
}
