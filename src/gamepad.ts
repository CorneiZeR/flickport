export type Labels = 'auto' | 'xbox' | 'ps'
// Sony's USB vendor id (Firefox drops the leading zero), or the names browsers report without it.
// Safari calls the DualShock 4 just "Wireless Controller".
export const isPlayStation = (id: string) =>
  /\b0?54c\b|dualsense|dualshock|playstation/i.test(id) || /^wireless controller/i.test(id)

const names = {
  xbox: {
    fire: 'RT',
    aim: 'LT',
    bumpers: 'LB / RB',
    triggers: 'LT / RT',
    right: 'RB',
    left: 'LB',
    weapon: 'B',
    back: 'Menu',
  },
  ps: {
    fire: 'R2',
    aim: 'L2',
    bumpers: 'L1 / R1',
    triggers: 'L2 / R2',
    right: 'R1',
    left: 'L1',
    weapon: '○',
    back: 'Options',
  },
  // Nothing is connected yet, so both layouts are shown.
  both: {
    fire: 'RT / R2',
    aim: 'LT / L2',
    bumpers: 'LB / RB (L1 / R1)',
    triggers: 'LT / RT (L2 / R2)',
    right: 'RB / R1',
    left: 'LB / L1',
    weapon: 'B / ○',
    back: 'Menu / Options',
  },
}
export function buttons(labels: Labels, id: string, claw: boolean) {
  const n = names[labels !== 'auto' ? labels : !id ? 'both' : isPlayStation(id) ? 'ps' : 'xbox']
  return {
    ...n,
    fire: claw ? n.right : n.fire,
    aim: claw ? n.left : n.aim,
    zoom: 'D-pad ↑ ↓',
    change: claw ? n.triggers : n.bumpers,
  }
}
// Indices of the standard gamepad mapping.
export const layout = (claw: boolean) => ({
  ...(claw ? { fire: 5, aim: 4, change: [6, 7] } : { fire: 7, aim: 6, change: [4, 5] }),
  weapon: 1,
  stop: 9,
  closer: 12,
  farther: 13,
})

export function shortName(id: string) {
  if (/\b0?(9cc|5c4)\b/i.test(id) || /^wireless controller/i.test(id)) return 'DualShock 4'
  return (
    id
      .replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '')
      .replace(/\s*\(.*$/, '')
      .replace(/\s*extended gamepad$/i, '')
      .trim() || id
  )
}
