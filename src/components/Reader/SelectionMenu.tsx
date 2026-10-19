import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Copy, Languages, PencilLine, Trash2 } from 'lucide-react'
import type { HlColor, Highlight } from '../../store/reader'
import s from './SelectionMenu.module.css'

export const HL_COLORS: { id: HlColor; name: string }[] = [
  { id: 'blush', name: '설렘' },
  { id: 'butter', name: '웃김' },
  { id: 'sage', name: '명대사' },
  { id: 'sky', name: '과학' },
]

export type MenuState =
  | { mode: 'new'; pid: string; start: number; end: number; text: string; rect: DOMRect }
  | { mode: 'edit'; hl: Highlight; rect: DOMRect }

type Props = {
  menu: MenuState
  onColor: (c: HlColor) => void
  onNote: () => void
  onCopy: () => void
  onEnglish: () => void
  onDelete: () => void
}

const coarse = () => window.matchMedia('(pointer: coarse)').matches

export function SelectionMenu({ menu, onColor, onNote, onCopy, onEnglish, onDelete }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ x: number; y: number; below: boolean } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    const r = menu.rect
    // On phones the system copy/paste bubble sits above the selection, so ours goes below.
    let below = coarse()
    let y = below ? r.bottom + 14 : r.top - height - 12
    if (!below && y < 64) { below = true; y = r.bottom + 12 }
    if (below && y + height > window.innerHeight - 12) y = r.top - height - 12
    const x = Math.min(Math.max(12, r.left + r.width / 2 - width / 2), window.innerWidth - width - 12)
    setPos({ x, y, below })
  }, [menu])

  const current = menu.mode === 'edit' ? menu.hl.color : null

  return (
    <motion.div
      ref={ref}
      className={s.menu}
      role="toolbar"
      aria-label="밑줄 도구"
      style={{ left: pos?.x ?? -999, top: pos?.y ?? -999 }}
      initial={{ opacity: 0, scale: 0.94, y: pos?.below ? -6 : 6 }}
      animate={{ opacity: pos ? 1 : 0, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 600, damping: 34 }}
      onPointerDown={(e) => e.preventDefault()}
      data-interactive
    >
      <div className={s.colors}>
        {HL_COLORS.map((c) => (
          <button key={c.id} className={s.color} data-color={c.id} aria-pressed={current === c.id} onClick={() => onColor(c.id)} aria-label={`${c.name} 밑줄`}>
            <span className={s.dot} />
            <span className={s.name}>{c.name}</span>
          </button>
        ))}
      </div>
      <span className={s.sep} aria-hidden="true" />
      <button className={s.action} onClick={onNote}><PencilLine size={18} /><span>메모</span></button>
      <button className={s.action} onClick={onCopy}><Copy size={18} /><span>복사</span></button>
      {menu.mode === 'new' ? (
        <button className={s.action} onClick={onEnglish}><Languages size={18} /><span>원문</span></button>
      ) : (
        <button className={s.action} onClick={onDelete}><Trash2 size={18} /><span>지우기</span></button>
      )}
    </motion.div>
  )
}
