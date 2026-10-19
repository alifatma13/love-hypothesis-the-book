// Chapter mood arc (design plan §4.2): the accent and opener wash follow the story's temperature.
type Mood = { accent: string; wash: string; tape: 'teal' | 'pink' | 'grid' }

const COOL = { accent: '#2088A3', wash: 'rgba(239,164,195,.14)', tape: 'teal' } as const
const AQUA = { accent: '#3E93AD', wash: 'rgba(79,159,182,.14)', tape: 'grid' } as const
const FEEL = { accent: '#B9659A', wash: 'rgba(239,164,195,.24)', tape: 'pink' } as const
const WARM = { accent: '#C9783B', wash: 'rgba(246,197,142,.26)', tape: 'pink' } as const
const COLD = { accent: '#5B7280', wash: 'rgba(91,114,128,.12)', tape: 'grid' } as const
const REPAIR = { accent: '#2C8BA5', wash: 'rgba(239,164,195,.16)', tape: 'teal' } as const
const END = { accent: '#C75F9D', wash: 'rgba(246,197,142,.3)', tape: 'pink' } as const
const QUIET = { accent: '#5A6B78', wash: 'transparent', tape: 'grid' } as const

export function moodFor(order: number): Mood {
  if (order <= 4) return COOL
  if (order <= 9) return AQUA
  if (order <= 13) return FEEL
  if (order <= 16) return WARM
  if (order <= 18) return COLD
  if (order <= 22) return REPAIR
  if (order === 23) return END
  return QUIET
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
