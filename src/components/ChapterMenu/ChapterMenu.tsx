import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Check, ChevronRight, FlaskConical, LayoutGrid } from 'lucide-react'
import { Sheet } from '../Sheet/Sheet'
import { useBook } from '../../content/load'
import { moodFor } from '../../content/mood'
import { useReader } from '../../store/reader'
import { useUi } from '../../store/ui'
import s from './ChapterMenu.module.css'

/** Hidden chapter list: opens from the ☰ button or the chapter title, jumps anywhere in one tap. */
export function ChapterMenu() {
  const open = useUi((u) => u.sheet === 'chapters')
  const openSheet = useUi((u) => u.openSheet)
  const book = useBook()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const progress = useReader((r) => r.progress)
  const verdicts = useReader((r) => r.verdicts)
  const current = pathname.startsWith('/ch/') ? pathname.slice(4) : useReader.getState().last?.slug
  const list = useRef<HTMLOListElement>(null)

  // Bring the chapter you're on into view when the menu opens.
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => list.current?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'center' }), 60)
    return () => clearTimeout(t)
  }, [open])

  const go = (path: string) => {
    openSheet(null)
    navigate(path)
  }

  return (
    <Sheet open={open} onClose={() => openSheet(null)} title="챕터" label="Chapters" side="left">
      <ol className={s.list} ref={list}>
        {book.sections.map((x) => {
          const p = progress[x.slug]
          const pct = p?.done ? 1 : p?.pct ?? 0
          const isCurrent = x.slug === current
          const v = verdicts[x.slug]
          return (
            <li key={x.slug}>
              <button
                className={s.row}
                data-current={isCurrent}
                style={{ ['--accent' as string]: moodFor(x.order).accent }}
                onClick={() => go(`/ch/${x.slug}`)}
                aria-current={isCurrent ? 'page' : undefined}
              >
                <span className={s.num}>{x.kind === 'chapter' ? x.slug : x.kind === 'prologue' ? 'P' : x.kind === 'epilogue' ? 'E' : '✎'}</span>
                <span className={s.body}>
                  <span className={s.title}>
                    {x.title}
                    {v && <span className={s.verdict} data-v={v}>{v === 'supported' ? '채택' : '기각'}</span>}
                  </span>
                  {x.hypothesis && <span className={s.hyp}>{x.hypothesis}</span>}
                  <span className={s.bar} aria-hidden="true"><span style={{ transform: `scaleX(${pct})` }} /></span>
                </span>
                <span className={s.state}>
                  {p?.done ? (
                    <Check size={18} strokeWidth={2.5} aria-label="다 읽음" />
                  ) : isCurrent ? (
                    <FlaskConical size={18} strokeWidth={2} aria-label="읽는 중" />
                  ) : pct > 0 ? (
                    <span className={s.pct}>{Math.round(pct * 100)}%</span>
                  ) : (
                    <span className={s.min}>{x.minutes}분</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <button className={s.all} onClick={() => go('/toc')}>
        <LayoutGrid size={18} strokeWidth={1.75} /> 전체 실험 목록 보기 <ChevronRight size={18} />
      </button>
    </Sheet>
  )
}
