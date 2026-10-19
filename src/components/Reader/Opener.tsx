import { useRef } from 'react'
import { ArrowDown, Heart } from 'lucide-react'
import { gsap, SplitText, useGSAP } from '../../motion/gsap'
import { moodFor } from '../../content/mood'
import type { SectionMeta } from '../../content/types'
import { Polaroid } from '../Polaroid'
import s from './Opener.module.css'

type Props = { meta: SectionMeta; play: boolean; onDone: () => void }

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`
}

const VARIANT = {
  prologue: { kicker: 'Preliminary Observations', stamp: '관찰 개시', stampEn: 'OBSERVATION' },
  chapter: { kicker: 'Experiment No.', stamp: '가설 등록', stampEn: 'LOGGED' },
  epilogue: { kicker: 'Conclusion', stamp: '결론', stampEn: 'CONCLUDED' },
  note: { kicker: "Author's Note", stamp: '', stampEn: '' },
}

export function Opener({ meta, play, onDone }: Props) {
  const root = useRef<HTMLElement>(null)
  const mood = moodFor(meta.order)
  const v = VARIANT[meta.kind]
  const tilt = ((meta.order * 37) % 7) - 3 || 2.5

  useGSAP(
    () => {
      if (!play || meta.kind === 'note') return
      const q = gsap.utils.selector(root)
      const hyp = q('[data-hyp]')[0] as HTMLElement | undefined
      const split = hyp ? SplitText.create(hyp, { type: 'chars', charsClass: s.char }) : null
      const chars = split?.chars ?? []
      const typeTime = Math.min(1.4, chars.length * 0.018)

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish })
      tl.from(q('[data-grid]'), { opacity: 0, duration: 0.4 })
        .from(q('[data-kicker]'), { y: 10, opacity: 0, duration: 0.4 }, 0.1)
        .from(q('[data-num] text'), { strokeDashoffset: 900, duration: 1, ease: 'power2.inOut' }, 0.15)
        .from(q('[data-num] text'), { fillOpacity: 0, duration: 0.35, ease: 'none' }, '>-0.15')
        .from(q('[data-title]'), { y: 14, opacity: 0, duration: 0.5 }, 0.3)
        .from(q('[data-label]'), { y: 12, opacity: 0, duration: 0.4 }, '<0.15')
        .from(q('[data-photo]'), { y: -36, rotate: tilt + 9, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.45)
        .from(q('[data-card]'), { y: 26, rotate: -3, opacity: 0, duration: 0.55 }, 0.7)
      if (chars.length) tl.from(chars, { opacity: 0, duration: 0.01, stagger: typeTime / chars.length, ease: 'none' })
      tl.from(q('[data-stamp]'), { scale: 2.3, rotate: -24, opacity: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' }, '+=0.1')
        .to(q('[data-card]'), { keyframes: { x: [0, 3, -3, 1, 0] }, duration: 0.18, ease: 'none' }, '<0.06')
        .set(q('[data-caret]'), { opacity: 1 }, 0)
        .to(q('[data-caret]'), { opacity: 0, duration: 0.2 }, '>')
        .from(q('[data-cue]'), { opacity: 0, y: -8, duration: 0.5 })
      if (meta.kind === 'epilogue') {
        const floats = q('[data-float]')
        const stagger = { each: 0.09, from: 'center' } as const
        tl.fromTo(floats, { y: 40, scale: 0.4 }, { y: -260, scale: 1, duration: 3.2, ease: 'sine.out', stagger }, 0.6)
          .to(floats, { keyframes: { opacity: [0, 0.9, 0.9, 0] }, duration: 3.2, ease: 'none', stagger }, 0.6)
      }

      // Any tap, key, wheel or touch-scroll skips straight to the end.
      const skip = () => tl.progress(1)
      const opts = { once: true, passive: true } as const
      window.addEventListener('pointerdown', skip, opts)
      window.addEventListener('keydown', skip, opts)
      window.addEventListener('wheel', skip, opts)
      window.addEventListener('touchmove', skip, opts)
      function finish() {
        window.removeEventListener('pointerdown', skip)
        window.removeEventListener('keydown', skip)
        window.removeEventListener('wheel', skip)
        window.removeEventListener('touchmove', skip)
        onDone()
      }
      return finish
    },
    { scope: root, dependencies: [play, meta.slug] },
  )

  if (meta.kind === 'note') {
    return (
      <header className={`${s.opener} ${s.plain}`}>
        <p className={`caps ${s.kicker}`}>{v.kicker}</p>
        <h1 className={s.wordTitle}>{meta.title}</h1>
      </header>
    )
  }

  return (
    <header
      ref={root}
      className={s.opener}
      data-kind={meta.kind}
      style={{ ['--accent' as string]: mood.accent, ['--wash' as string]: mood.wash }}
    >
      <div className={`graph ${s.grid}`} data-grid aria-hidden="true" />

      <div className={s.left}>
        <p className={`caps ${s.kicker}`} data-kicker>{v.kicker}</p>
        {meta.kind === 'chapter' ? (
          <>
            <h1 className="sr-only">{meta.title}</h1>
            <svg className={s.num} data-num viewBox="0 0 300 190" aria-hidden="true">
              <text x="150" y="168" textAnchor="middle">{meta.slug}</text>
            </svg>
            <p className={s.label} data-label>
              {meta.title} <span>· {meta.titleEn}</span>
            </p>
          </>
        ) : (
          <h1 className={`${s.wordTitle} ${meta.kind === 'epilogue' ? s.foil : ''}`} data-title>{meta.title}</h1>
        )}

        {meta.hypothesis ? (
          <div className={s.card} data-card>
            <p className={`caps ${s.cardLabel}`}>Hypothesis <span aria-hidden="true">▸</span> 가설</p>
            <blockquote className={s.hyp} lang="ko">
              <span data-hyp>{meta.hypothesis}</span>
              <span className={s.caret} data-caret aria-hidden="true">▍</span>
            </blockquote>
            <p className={s.hypEn} lang="en">{meta.hypothesisEn}</p>
            <span className={`stamp ${s.stamp}`} data-stamp aria-hidden="true">
              {v.stamp}
              <small>{today()}</small>
            </span>
          </div>
        ) : (
          <div className={`${s.card} ${s.sticky}`} data-card>
            <p className={s.stickyText}>{meta.kind === 'prologue' ? '관찰 기록 시작.' : '실험 종료. 결과를 정리할 시간.'}</p>
            <p className={s.stickySub}>{meta.kind === 'prologue' ? '— 피험자: Olive Smith, 대학원 면접 날' : '— 최종 보고서, Olive Smith'}</p>
            <span className={`stamp ${s.stamp}`} data-stamp aria-hidden="true">
              {v.stamp}
              <small>{today()}</small>
            </span>
          </div>
        )}
      </div>

      {meta.image && (
        <div className={s.photo} data-photo>
          <Polaroid img={meta.image} caption={meta.image.caption} tilt={tilt} tape={mood.tape} eager alt="" />
        </div>
      )}

      {meta.kind === 'epilogue' && (
        <div className={s.floats} aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} data-float style={{ left: `${6 + ((i * 53) % 88)}%`, bottom: `${(i * 7) % 30}%` }}>
              <Heart size={10 + (i % 4) * 5} fill="currentColor" strokeWidth={1.5} />
            </span>
          ))}
        </div>
      )}

      <p className={s.cue} data-cue aria-hidden="true">
        <ArrowDown size={16} strokeWidth={2} /> 스크롤해서 읽기
      </p>
    </header>
  )
}
