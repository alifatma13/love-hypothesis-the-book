import { Link, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { ChevronLeft, Clock, FlaskConical, NotebookPen, Settings2 } from 'lucide-react'
import { useBook } from '../../content/load'
import { moodFor } from '../../content/mood'
import { storyDate } from '../../content/storyDates'
import { useReader } from '../../store/reader'
import { useUi } from '../../store/ui'
import { useReducedMotion } from '../../motion/useReducedMotion'
import s from './Contents.module.css'

const KIND_LABEL: Record<string, string> = {
  prologue: 'PRELIMINARY OBSERVATIONS',
  epilogue: 'CONCLUSION',
  note: "AUTHOR'S NOTE",
}

export function Contents() {
  const book = useBook()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const { progress, last, verdicts, highlights } = useReader()
  const openSheet = useUi((u) => u.openSheet)

  const done = book.sections.filter((x) => progress[x.slug]?.done).length
  const totalChars = book.sections.reduce((a, x) => a + x.chars, 0)
  const readChars = book.sections.reduce((a, x) => a + x.chars * (progress[x.slug]?.done ? 1 : progress[x.slug]?.pct ?? 0), 0)
  const overall = Math.round((readChars / totalChars) * 100)

  return (
    <div className={`graph ${s.page}`}>
      <header className={s.bar}>
        <Link to="/" className="icon-btn" aria-label="표지로"><ChevronLeft size={24} strokeWidth={1.75} /></Link>
        <span className={s.barTitle}>실험 목록</span>
        <div style={{ display: 'flex' }}>
          <Link to="/notes" className="icon-btn" aria-label="실험 노트"><NotebookPen size={21} strokeWidth={1.75} /></Link>
          <button className="icon-btn" aria-label="읽기 설정" onClick={() => openSheet('settings')}><Settings2 size={21} strokeWidth={1.75} /></button>
        </div>
      </header>

      <main className={s.main}>
        <section className={s.head}>
          <p className="caps" style={{ color: 'var(--teal)', margin: 0 }}>Index of Experiments</p>
          <h1 className={s.h1}>Olive의 실험 목록</h1>
          <div className={s.overall}>
            <div className={s.track} aria-hidden="true">
              {book.sections.map((x) => {
                const p = progress[x.slug]
                const fill = p?.done ? 1 : p?.pct ?? 0
                return (
                  <span key={x.slug} style={{ ['--c' as string]: moodFor(x.order).accent }}>
                    <span style={{ transform: `scaleY(${Math.max(fill, 0)})` }} />
                  </span>
                )
              })}
            </div>
            <p className={s.overallText}>
              전체 <strong>{overall}%</strong> · 실험 {done}/{book.sections.length} 완료
              {highlights.length > 0 && <> · 밑줄 {highlights.length}개</>}
            </p>
          </div>
        </section>

        <ol className={s.list}>
          {book.sections.map((x, i) => {
            const mood = moodFor(x.order)
            const p = progress[x.slug]
            const pct = p?.done ? 1 : p?.pct ?? 0
            const current = last?.slug === x.slug && !p?.done
            const verdict = verdicts[x.slug]
            return (
              <motion.li
                key={x.slug}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 12) * 0.035, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  className={s.row}
                  data-current={current}
                  data-done={!!p?.done}
                  style={{ ['--accent' as string]: mood.accent }}
                  onClick={() => navigate(`/ch/${x.slug}`)}
                >
                  <span className={s.num} aria-hidden="true">
                    {x.kind === 'chapter' ? x.slug : x.kind === 'prologue' ? 'P' : x.kind === 'epilogue' ? 'E' : '✎'}
                  </span>
                  <span className={s.body}>
                    <span className={`caps ${s.kicker}`}>
                      {x.kind === 'chapter' ? `Experiment No.${x.slug}` : KIND_LABEL[x.kind]}
                    </span>
                    <span className={s.title}>
                      {x.title}
                      {current && <span className={s.badge}><FlaskConical size={12} strokeWidth={2.2} /> 읽는 중 {Math.round(pct * 100)}%</span>}
                    </span>
                    {x.hypothesis && <span className={s.hyp}>{x.hypothesis}</span>}
                    <span className={s.meta}>
                      <span><Clock size={13} strokeWidth={2} /> 약 {x.minutes}분{storyDate(x.slug) && <> · {storyDate(x.slug)}</>}</span>
                      <span className={s.ticks} aria-label={`${Math.round(pct * 100)}% 읽음`}>
                        {[0, 1, 2, 3, 4].map((t) => <span key={t} data-on={pct >= (t + 1) / 5 - 0.001} />)}
                      </span>
                    </span>
                  </span>
                  {verdict && (
                    <span className={`stamp ${s.miniStamp}`} data-v={verdict} aria-label={verdict === 'supported' ? '채택' : '기각'}>
                      {verdict === 'supported' ? '채택' : '기각'}
                    </span>
                  )}
                </button>
              </motion.li>
            )
          })}
        </ol>
      </main>
    </div>
  )
}
