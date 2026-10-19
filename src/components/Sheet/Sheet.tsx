import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { X } from 'lucide-react'
import s from './Sheet.module.css'

type Props = { open: boolean; onClose: () => void; title: string; label?: string; side?: 'left' | 'right'; children: ReactNode }

const isWide = () => window.matchMedia('(min-width: 900px)').matches

/** Bottom sheet on phones (drag down to close), side drawer on wide screens. */
export function Sheet({ open, onClose, title, label, side = 'right', children }: Props) {
  const drag = useDragControls()
  const panel = useRef<HTMLDivElement>(null)
  const wide = typeof window !== 'undefined' && isWide()
  const off = side === 'left' ? '-100%' : '100%'

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className={s.scrim}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={`${s.panel} ${wide ? (side === 'left' ? s.left : s.side) : s.bottom}`}
            initial={wide ? { x: off } : { y: '100%' }}
            animate={wide ? { x: 0 } : { y: 0 }}
            exit={wide ? { x: off } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            drag={wide ? false : 'y'}
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 500) && onClose()}
          >
            {!wide && <div className={s.grip} onPointerDown={(e) => drag.start(e)} aria-hidden="true"><span /></div>}
            <header className={s.head} onPointerDown={(e) => !wide && drag.start(e)}>
              <div>
                {label && <p className={`caps ${s.label}`}>{label}</p>}
                <h2 className={s.title}>{title}</h2>
              </div>
              <button className="icon-btn" onClick={onClose} aria-label="닫기">
                <X size={22} strokeWidth={1.75} />
              </button>
            </header>
            <div className={s.body}>{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
