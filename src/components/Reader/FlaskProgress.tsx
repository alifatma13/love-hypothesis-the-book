import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart } from 'lucide-react'
import s from './Reader.module.css'

// Outline from Lucide's flask-conical icon (ISC); the liquid is clipped to its body.
const BODY = 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2z'
const OUTLINE = 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2'

export function FlaskProgress({ pct, minutesLeft, scrolling }: { pct: number; minutesLeft: number; scrolling: boolean }) {
  const id = useId()
  const [squish, setSquish] = useState(0)
  const full = pct >= 0.995
  const level = 22 - Math.min(1, pct) * 15 // fills from the base (y=22) to the neck (y=7)

  return (
    <button
      className={s.flask}
      onClick={() => setSquish((n) => n + 1)}
      aria-label={`진행률 ${Math.round(pct * 100)}%, 약 ${minutesLeft}분 남음`}
      data-full={full}
    >
      <motion.svg
        key={squish}
        viewBox="0 0 24 24"
        width="26"
        height="26"
        initial={squish ? { scaleY: 0.82, scaleX: 1.12 } : false}
        animate={{ scaleY: 1, scaleX: 1 }}
        transition={{ type: 'spring', stiffness: 600, damping: 12 }}
        style={{ overflow: 'visible', transformOrigin: '50% 100%' }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={id}><path d={BODY} /></clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          <motion.rect x="0" width="24" height="24" animate={{ y: level }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} className={s.liquid} />
          {scrolling && !full && (
            <>
              <circle className={s.bubble} cx="10" cy="21" r="0.9" />
              <circle className={s.bubble} cx="13.5" cy="21" r="0.7" style={{ animationDelay: '0.45s' }} />
            </>
          )}
        </g>
        <path d={OUTLINE} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8.5 2h7" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </motion.svg>
      <AnimatePresence>
        {(full || squish > 0) && (
          <motion.span
            key={`h${squish}${full}`}
            className={s.flaskHeart}
            initial={{ y: 0, scale: 0, opacity: 1 }}
            animate={{ y: -26, scale: 1, opacity: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            aria-hidden="true"
          >
            <Heart size={12} fill="currentColor" strokeWidth={1.5} />
          </motion.span>
        )}
      </AnimatePresence>
      <span className={s.flaskText}>
        <strong>{Math.round(pct * 100)}%</strong>
        <span>{full ? '실험 완료!' : `약 ${minutesLeft}분 남았어요`}</span>
      </span>
    </button>
  )
}
