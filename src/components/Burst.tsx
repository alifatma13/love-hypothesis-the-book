import { useMemo } from 'react'
import { motion } from 'motion/react'
import { Atom, FlaskConical, Heart, Sparkles } from 'lucide-react'

const ICONS = { heart: Heart, atom: Atom, flask: FlaskConical, sparkle: Sparkles }
type Kind = keyof typeof ICONS

/** A small one-shot burst of lab and heart icons from a point. */
export function Burst({ kinds = ['heart', 'sparkle'], count = 10, spread = 90, color = 'var(--rose)' }: {
  kinds?: Kind[]; count?: number; spread?: number; color?: string
}) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.5
        const r = spread * (0.55 + Math.random() * 0.6)
        return { k: kinds[i % kinds.length], x: Math.cos(a) * r, y: Math.sin(a) * r - 20, rot: (Math.random() - 0.5) * 120, s: 0.7 + Math.random() * 0.6 }
      }),
    [count, spread, kinds],
  )
  return (
    <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none', zIndex: 5 }}>
      {parts.map((p, i) => {
        const Icon = ICONS[p.k]
        return (
          <motion.span
            key={i}
            style={{ position: 'absolute', left: -9, top: -9, color }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{ x: p.x, y: p.y, scale: p.s, opacity: 0, rotate: p.rot }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], opacity: { delay: 0.45, duration: 0.45 } }}
          >
            <Icon size={18} fill={p.k === 'heart' ? 'currentColor' : 'none'} strokeWidth={1.75} />
          </motion.span>
        )
      })}
    </span>
  )
}
