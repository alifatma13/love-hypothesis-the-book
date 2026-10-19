import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, Atom, BookOpen, FlaskConical, Heart, Microscope, NotebookPen, Shuffle, TestTubeDiagonal } from 'lucide-react'
import { useBook } from '../../content/load'
import { useReader } from '../../store/reader'
import { useReducedMotion } from '../../motion/useReducedMotion'
import { Polaroid } from '../Polaroid'
import type { Img } from '../../content/types'
import s from './Cover.module.css'

type Snap = { key: string; caption: string; tilt: number; depth: number; className: string; tape: 'teal' | 'pink' | 'grid' }
const SNAPS: Snap[] = [
  { key: 'cover-kiss', caption: '그날 밤, 복도에서.', tilt: -7, depth: 0.5, className: s.snapA, tape: 'grid' },
  { key: 'cover-coffee', caption: '매주 수요일.', tilt: 8, depth: 0.7, className: s.snapB, tape: 'pink' },
  { key: 'cover-hero', caption: '가짜 연애 실험 중', tilt: -3, depth: 1, className: s.snapHero, tape: 'teal' },
]

const DRIFT = [
  { Icon: FlaskConical, x: '8%', y: '14%', d: 0 },
  { Icon: Atom, x: '84%', y: '9%', d: -3 },
  { Icon: Heart, x: '72%', y: '82%', d: -6 },
  { Icon: Microscope, x: '6%', y: '78%', d: -2 },
  { Icon: TestTubeDiagonal, x: '90%', y: '48%', d: -8 },
  { Icon: Heart, x: '22%', y: '46%', d: -4 },
  { Icon: Atom, x: '46%', y: '92%', d: -9 },
]

function Snapshot({ snap, img, px, py, i, reduced }: {
  snap: Snap; img: Img; px: MotionValue<number>; py: MotionValue<number>; i: number; reduced: boolean
}) {
  const x = useTransform(px, (v) => v * 18 * snap.depth)
  const y = useTransform(py, (v) => v * 14 * snap.depth)
  return (
    <motion.div className={`${s.snap} ${snap.className}`} style={{ x, y }}>
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.6}
        whileDrag={{ scale: 1.06, rotate: 0, zIndex: 10, cursor: 'grabbing' }}
        whileHover={reduced ? undefined : { scale: 1.03, rotate: snap.tilt * 0.4 }}
        initial={reduced ? false : { opacity: 0, y: -40, rotate: snap.tilt + 14, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotate: snap.tilt, scale: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16, delay: reduced ? 0 : 0.25 + i * 0.16 }}
        style={{ cursor: 'grab', touchAction: 'none' }}
      >
        <Polaroid img={img} caption={snap.caption} tape={snap.tape} eager alt={i === 2 ? 'Olive와 Adam 팬아트' : ''} />
      </motion.div>
    </motion.div>
  )
}

export function Cover() {
  const book = useBook()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const last = useReader((r) => r.last)
  const progress = useReader((r) => r.progress)
  const notesCount = useReader((r) => r.highlights.length + r.bookmarks.length)

  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })

  const chapters = book.sections.filter((x) => x.hypothesis)
  const dayIndex = useMemo(() => Math.floor(Date.now() / 86_400_000) % chapters.length, [chapters.length])
  const [hypIndex, setHypIndex] = useState(dayIndex)
  const hyp = chapters[hypIndex]

  const lastMeta = last ? book.sections.find((x) => x.slug === last.slug) : undefined
  const lastPct = last ? Math.round((progress[last.slug]?.pct ?? 0) * 100) : 0
  const started = !!lastMeta

  return (
    <main
      className={s.cover}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        px.set((e.clientX / window.innerWidth - 0.5) * 2)
        py.set((e.clientY / window.innerHeight - 0.5) * 2)
      }}
    >
      <div className={s.grid} aria-hidden="true" />
      {!reduced && (
        <div className={s.drift} aria-hidden="true">
          {DRIFT.map(({ Icon, x, y, d }, i) => (
            <Icon key={i} size={i % 2 ? 30 : 40} strokeWidth={1.25} style={{ left: x, top: y, animationDelay: `${d}s` }} />
          ))}
        </div>
      )}

      <section className={s.collage} aria-label="사진">
        {SNAPS.map((snap, i) => (
          <Snapshot key={snap.key} snap={snap} img={book.covers[snap.key]} px={px} py={py} i={i} reduced={reduced} />
        ))}
      </section>

      <section className={s.titleBlock}>
        <motion.p className={s.author} initial={reduced ? false : { opacity: 0, letterSpacing: '0.6em' }}
          animate={{ opacity: 1, letterSpacing: '0.32em' }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
          ALI HAZELWOOD
        </motion.p>
        <h1 className={s.title}>
          <motion.span className={s.script} initial={reduced ? false : { opacity: 0, y: 14, rotate: -10 }}
            animate={{ opacity: 1, y: 0, rotate: -6 }} transition={{ delay: 0.15, type: 'spring', stiffness: 120, damping: 14 }}>
            the Love
          </motion.span>
          <motion.span className={s.serif} initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            Hypothesis
          </motion.span>
          <motion.span className={s.ko} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            러브 하이포시스
          </motion.span>
        </h1>
        <p className={s.tagline}>스탠퍼드 박사 과정 Olive의 비밀 실험 노트</p>

        <div className={s.actions}>
          {started ? (
            <button className={`btn primary ${s.cta}`} onClick={() => navigate(`/ch/${lastMeta!.slug}`)}>
              <BookOpen size={19} strokeWidth={2} />
              이어 읽기
              <span className={s.ctaMeta}>{lastMeta!.title} · {lastPct}%</span>
            </button>
          ) : (
            <button className={`btn primary ${s.cta}`} onClick={() => navigate('/ch/00')}>
              <BookOpen size={19} strokeWidth={2} />
              읽기 시작
            </button>
          )}
          <Link to="/toc" className={`btn ghost ${s.secondary}`}>실험 목록</Link>
          {notesCount > 0 && (
            <Link to="/notes" className={`btn ghost ${s.secondary}`} aria-label="실험 노트">
              <NotebookPen size={18} strokeWidth={1.75} />
            </Link>
          )}
        </div>

        {hyp && (
          <motion.aside className={s.today} initial={reduced ? false : { opacity: 0, y: 20, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: -1.2 }} transition={{ delay: 0.9, type: 'spring', stiffness: 140, damping: 18 }}>
            <span className={`tape pink ${s.todayTape}`} aria-hidden="true" />
            <p className={`caps ${s.todayLabel}`}>오늘의 가설 · No.{hyp.slug}</p>
            <p className={s.todayText}>{hyp.hypothesis}</p>
            <div className={s.todayActions}>
              <button className={s.todayBtn} onClick={() => setHypIndex((hypIndex + 1 + Math.floor(Math.random() * (chapters.length - 1))) % chapters.length)}>
                <Shuffle size={15} /> 다른 가설
              </button>
              <Link className={s.todayBtn} to={`/ch/${hyp.slug}`}>
                {hyp.title} 읽기 <ArrowRight size={15} />
              </Link>
            </div>
          </motion.aside>
        )}
      </section>
    </main>
  )
}
