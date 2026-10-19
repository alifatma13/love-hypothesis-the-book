// Chapter mood arc (design plan §4.2): the accent and opener wash follow the story's temperature.
type Mood = { accent: string; wash: string; tape: 'teal' | 'pink' | 'grid' }

const COOL = { accent: '#0A8FB0', wash: 'rgba(255,156,198,.26)', tape: 'teal' } as const
const AQUA = { accent: '#0B95A3', wash: 'rgba(34,184,214,.24)', tape: 'grid' } as const
const FEEL = { accent: '#D2478F', wash: 'rgba(255,156,198,.34)', tape: 'pink' } as const
const WARM = { accent: '#E0702A', wash: 'rgba(255,190,110,.36)', tape: 'pink' } as const
const COLD = { accent: '#4D6F8F', wash: 'rgba(110,150,190,.2)', tape: 'grid' } as const
const REPAIR = { accent: '#0C93B5', wash: 'rgba(255,156,198,.24)', tape: 'teal' } as const
const END = { accent: '#E0479A', wash: 'rgba(255,190,110,.38)', tape: 'pink' } as const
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
