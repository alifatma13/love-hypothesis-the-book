import { AnimatePresence, motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { useUi } from '../../store/ui'
import s from './Toasts.module.css'

export function Toasts() {
  const toasts = useUi((u) => u.toasts)
  return (
    <div className={s.wrap} role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            className={s.toast}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          >
            {t.tone === 'love' && <Heart size={15} fill="currentColor" className={s.heart} />}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
