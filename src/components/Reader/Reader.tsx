import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Bookmark, ChevronDown, ChevronLeft, ChevronRight, List, NotebookPen, Type } from 'lucide-react'
import { prefetchChapter, useBook, useChapter } from '../../content/load'
import { moodFor, pad2 } from '../../content/mood'
import { useReader, type HlColor, type Highlight } from '../../store/reader'
import { useUi } from '../../store/ui'
import { prefersReducedMotionNow } from '../../motion/useReducedMotion'
import { textOffset, trimRange } from '../../lib/highlight'
import { Opener } from './Opener'
import { EmailCard, InlineImage, Paragraph, SmsThread } from './Blocks'
import { SelectionMenu, HL_COLORS, type MenuState } from './SelectionMenu'
import { NoteSheet } from './NoteSheet'
import { ChapterResult } from './ChapterResult'
import { FlaskProgress } from './FlaskProgress'
import { Burst } from '../Burst'
import s from './Reader.module.css'

const EMPTY: Highlight[] = []
const coarse = () => window.matchMedia('(pointer: coarse)').matches
const barOffset = () => 52 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-top')) || 0)

export function Reader({ slug }: { slug: string }) {
  const book = useBook()
  const chapter = useChapter(slug)
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const idx = book.sections.findIndex((x) => x.slug === slug)
  const meta = book.sections[idx]
  const prev = book.sections[idx - 1]
  const next = book.sections[idx + 1]
  const mood = moodFor(meta.order)

  const showEnglish = useReader((r) => r.settings.showEnglish)
  const allHighlights = useReader((r) => r.highlights)
  const allBookmarks = useReader((r) => r.bookmarks)
  const { savePosition, markDone, markSeen, toggleBookmark, addHighlight, updateHighlight, removeHighlight } = useReader.getState()
  const openSheet = useUi((u) => u.openSheet)
  const toast = useUi((u) => u.toast)

  // Decided once on entry: where to land, and whether the opener plays.
  const [entry] = useState(() => {
    const st = useReader.getState()
    const p = st.progress[slug]
    const jump = params.get('p')
    const resume = !jump && p && !p.done && p.pid !== 'p000' ? p.pid : null
    return { target: jump ?? resume, isJump: !!jump, play: !jump && !resume && !st.seen[slug] && !prefersReducedMotionNow() }
  })

  const article = useRef<HTMLElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const [chrome, setChrome] = useState(true)
  const [pct, setPct] = useState(0)
  const [scrolling, setScrolling] = useState(false)
  const [farDown, setFarDown] = useState(false)
  const [currentPid, setCurrentPid] = useState('p000')
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [noteFor, setNoteFor] = useState<Highlight | null>(null)
  const [enSet, setEnSet] = useState<Set<string>>(() => new Set())
  const [bmBurst, setBmBurst] = useState(0)
  const menuRef = useRef(menu)
  menuRef.current = menu

  const proseText = useMemo(() => {
    const m = new Map<string, string>()
    for (const b of chapter.blocks) if (b.type === 'prose') m.set(b.id, b.text)
    return m
  }, [chapter])

  const hlByPid = useMemo(() => {
    const m = new Map<string, Highlight[]>()
    for (const h of allHighlights) if (h.slug === slug) m.set(h.pid, [...(m.get(h.pid) ?? []), h])
    return m
  }, [allHighlights, slug])

  const bmSet = useMemo(() => new Set(allBookmarks.filter((b) => b.slug === slug).map((b) => b.pid)), [allBookmarks, slug])

  // Fetch the next chapter in the background so turning the page is instant.
  useEffect(() => {
    if (!next) return
    const t = setTimeout(() => prefetchChapter(next.slug), 2500)
    return () => clearTimeout(t)
  }, [next])

  /* ---------- Landing: resume or jump to a paragraph ---------- */
  const landed = useRef(false)
  useLayoutEffect(() => {
    if (!entry.target) return
    const go = () => {
      const el = document.querySelector<HTMLElement>(`[data-pid="${entry.target}"]`)
      if (!el) return
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - barOffset() - 18, behavior: 'instant' })
      if (entry.isJump) {
        el.classList.add(s.flash)
        setTimeout(() => el.classList.remove(s.flash), 1800)
      }
    }
    go()
    document.fonts?.ready.then(go) // late font loads shift the text; land again
    if (!entry.isJump && !landed.current) toast('지난번 읽던 곳이에요')
    landed.current = true
  }, [entry, toast])

  /* ---------- Scroll: progress, current paragraph, bars ---------- */
  const save = useCallback(() => {
    const el = article.current
    if (!el) return
    const y = window.scrollY
    const top = el.offsetTop
    const p = Math.max(0, Math.min(1, (y - top + window.innerHeight * 0.15) / Math.max(1, el.offsetHeight - window.innerHeight * 0.85)))
    const rect = el.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, barOffset() + 28)
    const pid = (hit?.closest('[data-pid]') as HTMLElement | null)?.dataset.pid ?? (y < top ? 'p000' : null)
    if (pid) savePosition(slug, pid, p)
  }, [slug, savePosition])

  useEffect(() => {
    let raf = 0
    let lastY = window.scrollY
    let saveT: ReturnType<typeof setTimeout>
    let stopT: ReturnType<typeof setTimeout>
    const update = () => {
      raf = 0
      const el = article.current
      if (!el) return
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      const top = el.offsetTop
      if (y < top - window.innerHeight * 0.3) setChrome(true)
      else if (dy > 6) setChrome(false)
      else if (dy < -12) setChrome(true)
      const p = Math.max(0, Math.min(1, (y - top + window.innerHeight * 0.15) / Math.max(1, el.offsetHeight - window.innerHeight * 0.85)))
      setPct(p)
      setFarDown(y > window.innerHeight * 1.5)
      const rect = el.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.left + rect.width / 2, barOffset() + 28)
      const pid = (hit?.closest('[data-pid]') as HTMLElement | null)?.dataset.pid
      if (pid) setCurrentPid(pid)
      setScrolling(true)
      clearTimeout(stopT)
      stopT = setTimeout(() => setScrolling(false), 450)
      clearTimeout(saveT)
      saveT = setTimeout(save, 500)
      if (menuRef.current?.mode === 'edit') setMenu(null)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    // Measure once after landing (resume or top) so the flask shows where you really are.
    const first = setTimeout(() => {
      update()
      setChrome(true)
    }, 120)
    const onHide = () => document.visibilityState === 'hidden' && save()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', save)
      cancelAnimationFrame(raf)
      clearTimeout(first)
      clearTimeout(saveT)
      clearTimeout(stopT)
      save()
    }
  }, [save])

  // Reaching the result card counts as finishing the chapter.
  useEffect(() => {
    const el = result.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && markDone(slug), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [slug, markDone])

  /* ---------- Text selection → highlight menu ---------- */
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const check = () => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        if (menuRef.current?.mode === 'new') setMenu(null)
        return
      }
      const range = sel.getRangeAt(0)
      const startEl = range.startContainer.nodeType === 1 ? (range.startContainer as Element) : range.startContainer.parentElement
      const ko = startEl?.closest('[data-ko]')
      if (!ko || !article.current?.contains(ko)) return setMenu(null)
      const pid = (ko.closest('[data-pid]') as HTMLElement).dataset.pid!
      const text = proseText.get(pid)
      if (!text) return
      const rawStart = textOffset(ko, range.startContainer, range.startOffset)
      const rawEnd = ko.contains(range.endContainer) ? textOffset(ko, range.endContainer, range.endOffset) : text.length
      const { start, end } = trimRange(text, rawStart, Math.min(rawEnd, text.length))
      if (end - start < 1) return
      setMenu({ mode: 'new', pid, start, end, text: text.slice(start, end), rect: range.getBoundingClientRect() })
    }
    const onChange = () => {
      clearTimeout(t)
      t = setTimeout(check, coarse() ? 380 : 60)
    }
    document.addEventListener('selectionchange', onChange)
    return () => {
      document.removeEventListener('selectionchange', onChange)
      clearTimeout(t)
    }
  }, [proseText])

  const clearSelection = () => window.getSelection()?.removeAllRanges()
  const quote = (text: string) => `“${text}”\n— 알리 헤이즐우드, 『러브 하이포시스』 ${meta.title}`

  const onColor = (color: HlColor) => {
    if (!menu) return
    if (menu.mode === 'new') {
      addHighlight({ slug, pid: menu.pid, start: menu.start, end: menu.end, text: menu.text, color })
      clearSelection()
      const name = HL_COLORS.find((c) => c.id === color)!.name
      toast(`'${name}' 밑줄을 그었어요`, color === 'blush' ? 'love' : 'plain')
    } else {
      updateHighlight(menu.hl.id, { color })
    }
    setMenu(null)
  }
  const onNoteAction = () => {
    if (!menu) return
    if (menu.mode === 'new') {
      const id = addHighlight({ slug, pid: menu.pid, start: menu.start, end: menu.end, text: menu.text, color: 'butter' })
      clearSelection()
      setNoteFor(useReader.getState().highlights.find((h) => h.id === id) ?? null)
    } else setNoteFor(menu.hl)
    setMenu(null)
  }
  const onCopy = async () => {
    if (!menu) return
    try {
      await navigator.clipboard.writeText(quote(menu.mode === 'new' ? menu.text : menu.hl.text))
      toast('문장을 복사했어요')
    } catch {
      toast('복사하지 못했어요')
    }
    clearSelection()
    setMenu(null)
  }
  const onEnglish = () => {
    if (menu?.mode !== 'new') return
    const pid = menu.pid
    setEnSet((prevSet) => {
      const n = new Set(prevSet)
      if (n.has(pid)) n.delete(pid)
      else n.add(pid)
      return n
    })
    clearSelection()
    setMenu(null)
  }

  /* ---------- Taps ---------- */
  const lastPointer = useRef('mouse')
  const onArticleClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    const mark = t.closest('mark[data-hl]') as HTMLElement | null
    if (mark && !window.getSelection()?.toString()) {
      const hl = allHighlights.find((h) => h.id === mark.dataset.hl)
      if (hl) setMenu({ mode: 'edit', hl, rect: mark.getBoundingClientRect() })
      return
    }
    if (menu) return setMenu(null)
    if (window.getSelection()?.toString()) return
    if (t.closest('button, a, input, textarea, [data-interactive]')) return
    // Like a paper-book app: tap the page to show or hide the bars.
    if (lastPointer.current !== 'mouse') setChrome((c) => !c)
  }

  const bookmarked = bmSet.has(currentPid)
  const onBookmark = () => {
    const el = document.querySelector<HTMLElement>(`[data-pid="${currentPid}"]`)
    const snippet = (el?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 80)
    const added = toggleBookmark({ slug, pid: currentPid, snippet })
    if (added) setBmBurst((n) => n + 1)
    toast(added ? '북마크에 저장했어요' : '북마크를 지웠어요', added ? 'love' : 'plain')
  }

  /* ---------- Keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, textarea, [role="dialog"]')) return
      if (e.key === 'ArrowRight' && next) navigate(`/ch/${next.slug}`)
      else if (e.key === 'ArrowLeft' && prev) navigate(`/ch/${prev.slug}`)
      else if (e.key === 't' || e.key === 'T') useUi.getState().openSheet(useUi.getState().sheet === 'chapters' ? null : 'chapters')
      else if (e.key === 'b' || e.key === 'B') document.getElementById('bm-btn')?.click()
      else if (e.key === 'Escape') setMenu(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, next, prev])

  const minutesLeft = Math.max(1, Math.ceil(meta.minutes * (1 - pct)))

  return (
    <div className={s.reader} style={{ ['--accent' as string]: mood.accent }}>
      <div className={s.progress} aria-hidden="true">
        <motion.span style={{ scaleX: pct }} data-full={pct > 0.995} />
      </div>

      <header className={s.bar} data-hidden={!chrome}>
        <button className="icon-btn" onClick={() => openSheet('chapters')} aria-label="챕터 메뉴 열기">
          <List size={22} strokeWidth={1.75} />
        </button>
        <button className={s.barTitle} onClick={() => openSheet('chapters')} aria-label={`${meta.title}, 챕터 메뉴 열기`}>
          {meta.kind === 'chapter' && <span className={s.barNum}>No.{pad2(meta.order)}</span>}
          {meta.title}
          <ChevronDown size={16} strokeWidth={2} className={s.barChevron} />
        </button>
        <div className={s.barRight}>
          <button id="bm-btn" className="icon-btn" aria-pressed={bookmarked} onClick={onBookmark} aria-label={bookmarked ? '북마크 지우기' : '북마크'} style={{ position: 'relative' }}>
            <motion.span key={bmBurst} initial={bmBurst ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 700, damping: 12 }} style={{ display: 'grid' }}>
              <Bookmark size={21} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
            </motion.span>
            {bmBurst > 0 && <Burst key={bmBurst} count={8} spread={34} kinds={['heart']} />}
          </button>
          <button className="icon-btn" onClick={() => openSheet('settings')} aria-label="읽기 설정">
            <Type size={21} strokeWidth={1.75} />
          </button>
          <button className="icon-btn" onClick={() => navigate('/notes')} aria-label="실험 노트">
            <NotebookPen size={21} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <Opener meta={meta} play={entry.play} onDone={() => markSeen(slug)} />

      <article
        ref={article}
        className={s.article}
        lang="ko"
        onPointerDown={(e) => (lastPointer.current = e.pointerType)}
        onClick={onArticleClick}
      >
        {chapter.blocks.map((b) => {
          switch (b.type) {
            case 'prose':
              return (
                <Paragraph
                  key={b.id}
                  block={b}
                  hls={hlByPid.get(b.id) ?? EMPTY}
                  english={showEnglish || enSet.has(b.id)}
                  animateEn={!showEnglish && enSet.has(b.id)}
                  bookmarked={bmSet.has(b.id)}
                  onNote={setNoteFor}
                />
              )
            case 'email':
              return <EmailCard key={b.id} block={b} />
            case 'sms':
              return <SmsThread key={b.id} block={b} />
            case 'image':
              return <InlineImage key={b.id} block={b} />
          }
        })}
        <div ref={result}>
          <ChapterResult meta={meta} next={next} />
        </div>
      </article>

      <nav className={s.dock} data-hidden={!chrome} aria-label="장 이동">
        <button className="icon-btn" disabled={!prev} onClick={() => prev && navigate(`/ch/${prev.slug}`)} aria-label="이전 장">
          <ChevronLeft size={22} strokeWidth={1.75} />
        </button>
        <FlaskProgress pct={pct} minutesLeft={minutesLeft} scrolling={scrolling} />
        <button className="icon-btn" disabled={!next} onClick={() => next && navigate(`/ch/${next.slug}`)} aria-label="다음 장">
          <ChevronRight size={22} strokeWidth={1.75} />
        </button>
      </nav>

      <AnimatePresence>
        {farDown && (
          <motion.button
            className={s.toTop}
            data-quiet={!chrome}
            onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotionNow() ? 'instant' : 'smooth' })}
            aria-label="맨 위로"
            title="맨 위로"
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 12 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
          >
            <ArrowUp size={20} strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menu && (
          <SelectionMenu
            key={menu.mode === 'edit' ? menu.hl.id : 'new'}
            menu={menu}
            onColor={onColor}
            onNote={onNoteAction}
            onCopy={onCopy}
            onEnglish={onEnglish}
            onDelete={() => {
              if (menu.mode === 'edit') removeHighlight(menu.hl.id)
              setMenu(null)
              toast('밑줄을 지웠어요')
            }}
          />
        )}
      </AnimatePresence>

      <NoteSheet
        hl={noteFor}
        onClose={() => setNoteFor(null)}
        onSave={(note) => {
          if (noteFor) updateHighlight(noteFor.id, { note: note || undefined })
          setNoteFor(null)
          if (note) toast('메모를 남겼어요')
        }}
        onDelete={() => {
          if (noteFor) updateHighlight(noteFor.id, { note: undefined })
          setNoteFor(null)
        }}
      />
    </div>
  )
}
