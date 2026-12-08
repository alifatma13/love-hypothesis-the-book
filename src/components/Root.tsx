import { Suspense, useEffect } from 'react'
import { Link, useLocation, useOutlet, useRouteError } from 'react-router'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useReader } from '../store/reader'
import { useReducedMotion } from '../motion/useReducedMotion'
import { Toasts } from './Toasts/Toasts'
import { SettingsSheet } from './Settings/SettingsSheet'
import { Loading } from './Loading'
import { ChapterMenu } from './ChapterMenu/ChapterMenu'
import { Ambient } from './Ambient/Ambient'
import { Footer } from './Footer/Footer'
import s from './Root.module.css'

const SIZES = [16, 17.5, 18.5, 20, 22]
const LEADING = [1.7, 1.85, 2]
const MEASURE = ['32em', '38em', '46em']

function useApplySettings() {
  const s = useReader((st) => st.settings)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = s.theme
    root.dataset.font = s.font
    root.style.setProperty('--reader-size', `${SIZES[s.fontSize] ?? 18.5}px`)
    root.style.setProperty('--reader-leading', String(LEADING[s.leading] ?? 1.85))
    root.style.setProperty('--reader-measure', MEASURE[s.width] ?? '34em')
  }, [s])
}

/** Fine ink texture shared by every rubber stamp on the site. */
function InkFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="ink-rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feComponentTransfer in="noise" result="speck">
          <feFuncA type="discrete" tableValues="1 1 1 0.35 1 1" />
        </feComponentTransfer>
        <feComposite in="d" in2="speck" operator="in" />
      </filter>
    </svg>
  )
}

const LAST_CHAPTER_PATH = '/ch/22'
const routeKey = (path: string) => (path.startsWith('/ch/') ? path : path.split('/')[1] || 'cover')

export function Root() {
  const location = useLocation()
  const isLastChapter = location.pathname === LAST_CHAPTER_PATH
  const outlet = useOutlet()
  const reduced = useReducedMotion()
  useApplySettings()

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <InkFilter />
      <Ambient />
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div
          key={routeKey(location.pathname)}
          className={s.frame}
          data-last-chapter={isLastChapter ? 'true' : undefined}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.25 } }}
          exit={{ opacity: 0, y: -18, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
        >
          {!reduced && (
            <motion.div
              className="graph"
              aria-hidden="true"
              style={{ position: 'fixed', inset: 0, zIndex: 80, pointerEvents: 'none' }}
              initial={{ clipPath: 'inset(0 0 0 0)' }}
              animate={{ clipPath: 'inset(0 0 0 100%)' }}
              transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
            />
          )}
          <div className={s.page}>
            <Suspense fallback={<Loading />}>{outlet}</Suspense>
          </div>
          {isLastChapter && <Footer />}
        </motion.div>
      </AnimatePresence>
      <Suspense fallback={null}><ChapterMenu /></Suspense>
      <SettingsSheet />
      <Toasts />
    </MotionConfig>
  )
}

export function RouteError() {
  const err = useRouteError() as Error | undefined
  return (
    <main style={{ maxWidth: 520, margin: '18vh auto', padding: '0 20px', textAlign: 'center' }}>
      <p className="caps" style={{ color: 'var(--ink-soft)' }}>Experiment failed</p>
      <h1 style={{ fontFamily: 'var(--font-body)', fontSize: 28 }}>페이지를 찾지 못했어요</h1>
      <p style={{ color: 'var(--ink-soft)' }}>
        {err?.message ? '데이터를 불러오는 중에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.' : '주소가 올바른지 확인해 주세요.'}
      </p>
      <p style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 28 }}>
        <button className="btn quiet" onClick={() => location.reload()}>다시 시도</button>
        <Link className="btn primary" to="/toc" style={{ textDecoration: 'none' }}>목차로</Link>
      </p>
    </main>
  )
}
