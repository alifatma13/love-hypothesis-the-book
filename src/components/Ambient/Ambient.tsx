import { memo } from 'react'
import { Atom, Beaker, Dna, FlaskConical, FlaskRound, Heart, Orbit, TestTubeDiagonal } from 'lucide-react'
import { useReducedMotion } from '../../motion/useReducedMotion'
import s from './Ambient.module.css'

// Faint lab glassware drifting behind every page. Positions are fixed (not random) so the
// layout never jumps between visits. Motion: slow bob, atoms spin, bubbles rise.
const PIECES = [
  { Icon: FlaskConical, x: 6, y: 12, size: 34, kind: 'bob', tone: 'a', d: 0 },
  { Icon: Atom, x: 88, y: 8, size: 38, kind: 'spin', tone: 'b', d: -4 },
  { Icon: Dna, x: 92, y: 42, size: 36, kind: 'bob', tone: 'a', d: -7 },
  { Icon: TestTubeDiagonal, x: 4, y: 48, size: 30, kind: 'tilt', tone: 'b', d: -2 },
  { Icon: Heart, x: 14, y: 30, size: 16, kind: 'bob', tone: 'b', d: -9 },
  { Icon: Beaker, x: 85, y: 74, size: 32, kind: 'tilt', tone: 'a', d: -5 },
  { Icon: Orbit, x: 9, y: 82, size: 34, kind: 'spin', tone: 'a', d: -11 },
  { Icon: FlaskRound, x: 52, y: 4, size: 26, kind: 'bob', tone: 'b', d: -3 },
  { Icon: Heart, x: 78, y: 24, size: 14, kind: 'bob', tone: 'b', d: -6 },
  { Icon: Atom, x: 40, y: 92, size: 24, kind: 'spin', tone: 'a', d: -8 },
]

const BUBBLES = [
  { x: 7, size: 7, dur: 16, d: 0 },
  { x: 11, size: 4, dur: 12, d: -5 },
  { x: 90, size: 6, dur: 18, d: -3 },
  { x: 86, size: 4, dur: 14, d: -9 },
  { x: 95, size: 5, dur: 20, d: -13 },
  { x: 3, size: 5, dur: 19, d: -11 },
]

export const Ambient = memo(function Ambient() {
  const reduced = useReducedMotion()
  return (
    <div className={s.layer} data-still={reduced} aria-hidden="true">
      {PIECES.map(({ Icon, x, y, size, kind, tone, d }, i) => (
        <span key={i} className={`${s.piece} ${s[kind]}`} data-tone={tone}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
          <Icon size={size} strokeWidth={1.4} />
        </span>
      ))}
      {BUBBLES.map((b, i) => (
        <span key={`b${i}`} className={s.bubble}
          style={{ left: `${b.x}%`, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.d}s` }} />
      ))}
    </div>
  )
})
