import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, ChevronLeft, Copy, Download, PencilLine, Trash2, Upload } from 'lucide-react'
import { useBook } from '../../content/load'
import { moodFor } from '../../content/mood'
import { useReader } from '../../store/reader'
import { useUi } from '../../store/ui'
import { HL_COLORS } from '../Reader/SelectionMenu'
import { Polaroid } from '../Polaroid'
import s from './Notebook.module.css'

type Tab = 'lines' | 'bookmarks' | 'report'
const TABS: { id: Tab; name: string }[] = [
  { id: 'lines', name: '밑줄·메모' },
  { id: 'bookmarks', name: '북마크' },
  { id: 'report', name: '실험 보고서' },
]

export function Notebook() {
  const book = useBook()
  const navigate = useNavigate()
  const { highlights, bookmarks, verdicts, removeHighlight, removeBookmark, importData } = useReader()
  const toast = useUi((u) => u.toast)
  const [tab, setTab] = useState<Tab>('lines')
  const [filter, setFilter] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)

  const titleOf = (slug: string) => book.sections.find((x) => x.slug === slug)?.title ?? slug
  const order = (slug: string) => Number(slug)
  const byPosition = <T extends { slug: string; pid: string }>(a: T, b: T) => order(a.slug) - order(b.slug) || a.pid.localeCompare(b.pid)

  const lines = [...highlights].filter((h) => !filter || h.color === filter).sort(byPosition)
  const marks = [...bookmarks].sort(byPosition)
  const chapters = book.sections.filter((x) => x.hypothesis)
  const supported = chapters.filter((x) => verdicts[x.slug] === 'supported').length
  const rejected = chapters.filter((x) => verdicts[x.slug] === 'rejected').length

  const exportJson = () => {
    const { highlights, bookmarks, verdicts, progress, last } = useReader.getState()
    const blob = new Blob([JSON.stringify({ app: 'lh-reader', version: 1, highlights, bookmarks, verdicts, progress, last }, null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `러브하이포시스-실험노트-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (f: File) => {
    try {
      const ok = importData(JSON.parse(await f.text()))
      toast(ok ? '실험 노트를 불러왔어요' : '올바른 파일이 아니에요')
    } catch {
      toast('파일을 읽지 못했어요')
    }
  }
  const copyAll = async () => {
    const text = [...highlights].sort(byPosition)
      .map((h) => `[${titleOf(h.slug)}] “${h.text}”${h.note ? `\n  ✎ ${h.note}` : ''}`)
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(`러브 하이포시스 · 나의 밑줄\n\n${text}`)
      toast('밑줄을 모두 복사했어요')
    } catch {
      toast('복사하지 못했어요')
    }
  }

  return (
    <div className={`graph ${s.page}`}>
      <header className={s.bar}>
        <button className="icon-btn" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))} aria-label="뒤로"><ChevronLeft size={24} strokeWidth={1.75} /></button>
        <span className={s.barTitle}>실험 노트</span>
        <Link to="/toc" className={s.barLink}>목차</Link>
      </header>

      <main className={s.main}>
        <section className={s.hero}>
          <div>
            <p className="caps" style={{ color: 'var(--teal)', margin: 0 }}>Lab Notebook</p>
            <h1 className={s.h1}>나의 실험 노트</h1>
            <p className={s.stats}>
              밑줄 <strong>{highlights.length}</strong> · 메모 <strong>{highlights.filter((h) => h.note).length}</strong> · 북마크 <strong>{bookmarks.length}</strong>
            </p>
          </div>
          <Polaroid img={book.covers.report} caption="연구 기록" tilt={4} tape="pink" className={s.heroPhoto} />
        </section>

        <div className={s.tabs} role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
              {t.name}
              {tab === t.id && <motion.span layoutId="tab-ink" className={s.tabInk} />}
            </button>
          ))}
        </div>

        {tab === 'lines' && (
          <section>
            <div className={s.legend} role="group" aria-label="색으로 거르기">
              <button aria-pressed={!filter} onClick={() => setFilter(null)}>전체</button>
              {HL_COLORS.map((c) => (
                <button key={c.id} aria-pressed={filter === c.id} data-color={c.id} onClick={() => setFilter(filter === c.id ? null : c.id)}>
                  <span className={s.swatch} /> {c.name}
                </button>
              ))}
            </div>
            {lines.length === 0 ? (
              <Empty text="본문에서 문장을 길게 눌러 선택하면 밑줄을 긋고 메모를 남길 수 있어요." />
            ) : (
              <ul className={s.list}>
                <AnimatePresence initial={false}>
                  {lines.map((h) => (
                    <motion.li key={h.id} layout exit={{ opacity: 0, x: -30 }} className={s.item} data-color={h.color}>
                      <button className={s.itemMain} onClick={() => navigate(`/ch/${h.slug}?p=${h.pid}`)}>
                        <span className={s.where} style={{ color: moodFor(order(h.slug)).accent }}>{titleOf(h.slug)}</span>
                        <span className={s.quote}>{h.text}</span>
                        {h.note && <span className={s.note}><PencilLine size={14} /> {h.note}</span>}
                      </button>
                      <button className="icon-btn" aria-label="밑줄 지우기" onClick={() => removeHighlight(h.id)}><Trash2 size={18} strokeWidth={1.75} /></button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        )}

        {tab === 'bookmarks' && (
          <section>
            {marks.length === 0 ? (
              <Empty text="읽는 중에 위쪽의 북마크 버튼을 누르면 지금 위치가 저장돼요." />
            ) : (
              <ul className={s.list}>
                <AnimatePresence initial={false}>
                  {marks.map((b) => (
                    <motion.li key={b.id} layout exit={{ opacity: 0, x: -30 }} className={s.item} data-color="bm">
                      <button className={s.itemMain} onClick={() => navigate(`/ch/${b.slug}?p=${b.pid}`)}>
                        <span className={s.where} style={{ color: moodFor(order(b.slug)).accent }}>
                          <Bookmark size={13} fill="currentColor" /> {titleOf(b.slug)}
                        </span>
                        <span className={s.quote}>{b.snippet}…</span>
                      </button>
                      <button className="icon-btn" aria-label="북마크 지우기" onClick={() => removeBookmark(b.id)}><Trash2 size={18} strokeWidth={1.75} /></button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        )}

        {tab === 'report' && (
          <section>
            <p className={s.reportSum}>
              가설 22개 중 <strong className={s.sup}>채택 {supported}</strong> · <strong className={s.rej}>기각 {rejected}</strong> · 미판정 {chapters.length - supported - rejected}
            </p>
            <ol className={s.report}>
              {chapters.map((x) => {
                const v = verdicts[x.slug]
                return (
                  <li key={x.slug}>
                    <Link to={`/ch/${x.slug}`} className={s.cell} style={{ ['--accent' as string]: moodFor(x.order).accent }}>
                      <span className={s.cellNum}>{x.slug}</span>
                      <span className={s.cellHyp}>{x.hypothesis}</span>
                      {v ? (
                        <span className={`stamp ${s.cellStamp}`} data-v={v}>{v === 'supported' ? '채택' : '기각'}</span>
                      ) : (
                        <span className={s.cellPending}>미판정</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        <section className={s.backup}>
          <h2 className={s.backupTitle}>백업</h2>
          <p className={s.backupText}>이 기기에만 저장돼요. 다른 기기로 옮기려면 파일로 내보낸 뒤 불러오세요.</p>
          <div className={s.backupActions}>
            <button className="btn quiet" onClick={copyAll} disabled={!highlights.length}><Copy size={17} /> 밑줄 텍스트 복사</button>
            <button className="btn quiet" onClick={exportJson}><Download size={17} /> 내보내기</button>
            <button className="btn quiet" onClick={() => file.current?.click()}><Upload size={17} /> 불러오기</button>
            <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          </div>
        </section>
      </main>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className={s.empty}>{text}</p>
}
