import { controllerMenu } from './menus.ts'
import { games, type Mode } from './model.ts'

export type Link = {
  from: string | null
  to: string | null
  mode: Mode
  sens: number | null
  dpi: number | null
}

// ?from=cs2&to=val&sens=1.5&dpi=800&mode=mouse
export function readLink(search: string, home: Mode): Link | null {
  const query = new URLSearchParams(search)
  if (!['from', 'to', 'mode'].some((k) => query.has(k))) return null
  const asked = query.get('mode')
  const mode: Mode = asked === 'pad' || asked === 'mouse' ? asked : home
  const known = (name: string) => {
    const id = query.get(name)
    return games.some((g) => g.id === id) && (mode === 'mouse' || controllerMenu(id!)) ? id : null
  }
  const number = (name: string) => {
    const n = Number(query.get(name) ?? NaN)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  const dpi = number('dpi')
  return {
    from: known('from'),
    to: known('to'),
    mode,
    sens: number('sens'),
    dpi: dpi && Number.isInteger(dpi) && dpi <= 100000 ? dpi : null,
  }
}
export function writeLink({ from, to, mode }: { from: string; to: string; mode: Mode }, home: Mode) {
  const query = new URLSearchParams({ from, to })
  if (mode !== home) query.set('mode', mode)
  history.replaceState(null, '', '?' + query)
}
