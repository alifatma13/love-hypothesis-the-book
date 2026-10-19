import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, Atom, BookOpen, FlaskConical, Heart, Microscope, NotebookPen, Shuffle, TestTubeDiagonal } from 'lucide-react'
import { useBook } from '../../content/load'
import { useReader } from '../../store/reader'
import { useReducedMotion } from '../../motion/useReducedMotion'
import { Polaroid } from '../Polaroid'
import type { Img } from '../../content/types'
import s from './Cover.module.css'

type Snap = { key: string; caption: string; tape: 'teal' | 'pink' | 'grid' }
const SNAPS: Snap[] = [
  { key: 'cover-kiss', caption: '그날 밤, 복도에서.', tape: 'grid' },
  { key: 'cover-coffee', caption: '매주 수요일.', tape: 'pink' },
  { key: 'cover-hero', caption: '가짜 연애 실험 중', tape: 'teal' },
]

// Three places on the table. The last one is the centre spot; tapping a photo moves it there.
type Slot = { left: string; top: string; width: string; tilt: number; depth: number; z: number }
const SLOTS: Slot[] = [
  { left: '0%', top: '4%', width: '46%', tilt: -7, depth: 0.5, z: 1 },
  { left: '56%', top: '0%', width: '44%', tilt: 8, depth: 0.7, z: 1 },
  { left: '21%', top: '22%', width: '58%', tilt: -3, depth: 1, z: 3 },
]
const CENTER = SLOTS.length - 1

const DRIFT = [
  { Icon: FlaskConical, x: '8%', y: '14%', d: 0 },
  { Icon: Atom, x: '84%', y: '9%', d: -3 },
  { Icon: Heart, x: '72%', y: '82%', d: -6 },
  { Icon: Microscope, x: '6%', y: '78%', d: -2 },
  { Icon: TestTubeDiagonal, x: '90%', y: '48%', d: -8 },
  { Icon: Heart, x: '22%', y: '46%', d: -4 },
  { Icon: Atom, x: '46%', y: '92%', d: -9 },
]

function Snapshot({ snap, slot, img, px, py, i, reduced, entering, onPick }: {
  snap: Snap; slot: Slot; img: Img; px: MotionValue<number>; py: MotionValue<number>; i: number
  reduced: boolean; entering: boolean; onPick: () => void
}) {
  const x = useTransform(px, (v) => v * 18 * slot.depth)
  const y = useTransform(py, (v) => v * 14 * slot.depth)
  const dragged = useRef(false)
  const spring = { type: 'spring', stiffness: 170, damping: 20 } as const
  return (
    <motion.div
      className={s.snap}
      style={{ x, y }}
      initial={false}
      animate={{ left: slot.left, top: slot.top, width: slot.width, zIndex: slot.z }}
      transition={reduced ? { duration: 0 } : { ...spring, zIndex: { duration: 0 } }}
    >
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.6}
        onDragStart={() => (dragged.current = true)}
        onClick={() => {
          if (dragged.current) return void (dragged.current = false)
          onPick()
        }}
        role="button"
        aria-label={slot.z === 3 ? `${snap.caption} (가운데 사진)` : `${snap.caption} 사진을 가운데로`}
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick()}
        whileDrag={{ scale: 1.06, rotate: 0, zIndex: 10, cursor: 'grabbing' }}
        whileHover={reduced ? undefined : { scale: 1.03, rotate: slot.tilt * 0.4 }}
        initial={reduced ? false : { opacity: 0, y: -40, rotate: slot.tilt + 14, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotate: slot.tilt, scale: 1 }}
        transition={{ ...spring, delay: reduced || !entering ? 0 : 0.25 + i * 0.16 }}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <Polaroid img={img} caption={snap.caption} tape={snap.tape} eager alt={snap.key === 'cover-hero' ? 'Olive와 Adam 팬아트' : ''} />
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

  // slotOf[photo] = which place on the table it's in. Tapping swaps it with the centre photo.
  const [slotOf, setSlotOf] = useState(() => SNAPS.map((_, i) => i))
  const [entering, setEntering] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 1200)
    return () => clearTimeout(t)
  }, [])
  const pick = (photo: number) =>
    setSlotOf((cur) => {
      if (cur[photo] === CENTER) return cur
      const front = cur.indexOf(CENTER)
      const next = [...cur]
      next[front] = cur[photo]
      next[photo] = CENTER
      return next
    })

  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })

  // Spoiler-safe: the card only offers hypotheses up to the chapter you've reached.
  // Before you start, that's the first one, and the button opens the prologue.
  const reached = Math.max(1, ...book.sections.filter((x) => progress[x.slug]).map((x) => x.order + (progress[x.slug].done ? 1 : 0)))
  const chapters = book.sections.filter((x) => x.hypothesis && x.order <= reached)
  const [hypIndex, setHypIndex] = useState<number | null>(null) // null = the chapter you're on
  const hyp = hypIndex === null ? chapters[chapters.length - 1] : chapters[hypIndex]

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
          <Snapshot key={snap.key} snap={snap} slot={SLOTS[slotOf[i]]} img={book.covers[snap.key]} px={px} py={py} i={i}
            reduced={reduced} entering={entering} onPick={() => pick(i)} />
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
            <p className={`caps ${s.todayLabel}`}>
              {!started ? '첫 번째 가설' : hypIndex === null ? '지금 실험 중인 가설' : '다시 보는 가설'} · No.{hyp.slug}
            </p>
            <p className={s.todayText}>{hyp.hypothesis}</p>
            <div className={s.todayActions}>
              {chapters.length > 1 ? (
                <button className={s.todayBtn} onClick={() => {
                  const cur = hypIndex ?? chapters.length - 1
                  setHypIndex((cur + 1 + Math.floor(Math.random() * (chapters.length - 1))) % chapters.length)
                }}>
                  <Shuffle size={15} /> 다른 가설
                </button>
              ) : <span />}
              <Link className={s.todayBtn} to={started ? `/ch/${hyp.slug}` : '/ch/00'}>
                {started ? `${hyp.title} 읽기` : '프롤로그부터 읽기'} <ArrowRight size={15} />
              </Link>
            </div>
          </motion.aside>
        )}
      </section>
    </main>
  )
}
