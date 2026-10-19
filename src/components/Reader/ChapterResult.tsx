import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Clock, NotebookPen } from 'lucide-react'
import type { SectionMeta } from '../../content/types'
import { useBook } from '../../content/load'
import { moodFor } from '../../content/mood'
import { useReader, type Verdict } from '../../store/reader'
import { useUi } from '../../store/ui'
import { Burst } from '../Burst'
import s from './ChapterResult.module.css'

export function ChapterResult({ meta, next }: { meta: SectionMeta; next?: SectionMeta }) {
  const navigate = useNavigate()
  const verdict = useReader((r) => r.verdicts[meta.slug])
  const setVerdict = useReader((r) => r.setVerdict)
  const toast = useUi((u) => u.toast)
  const [burst, setBurst] = useState(0)
  const book = useBook()
  const fallInLove = book.sections.find((x) => x.slug === '10')

  const choose = (v: Verdict) => {
    setVerdict(meta.slug, v)
    setBurst((n) => n + 1)
    toast(v === 'supported' ? '가설 채택! 실험 노트에 기록했어요' : '가설 기각. 과학은 원래 그런 거예요', v === 'supported' ? 'love' : 'plain')
  }

  return (
    <section className={s.wrap} aria-label="실험 결과">
      {meta.hypothesis ? (
        <div className={s.card}>
          <p className={`caps ${s.kicker}`}>Result · 실험 결과</p>
          <p className={s.hyp}>“{meta.hypothesis}”</p>
          <p className={s.ask}>이 가설, 어떻게 판정할까요?</p>
          <div className={s.choices}>
            {(['supported', 'rejected'] as const).map((v) => (
              <button key={v} className={s.choice} data-v={v} aria-pressed={verdict === v} onClick={() => choose(v)}>
                <span className={s.choiceKo}>{v === 'supported' ? '채택' : '기각'}</span>
                <span className={s.choiceEn}>{v === 'supported' ? 'Supported' : 'Rejected'}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="popLayout">
            {verdict && (
              <motion.span
                key={verdict + burst}
                className={`stamp ${s.bigStamp}`}
                data-v={verdict}
                initial={burst ? { scale: 2.4, rotate: -30, opacity: 0 } : false}
                animate={{ scale: 1, rotate: -12, opacity: 0.92 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 13 }}
                aria-hidden="true"
              >
                {verdict === 'supported' ? '채택' : '기각'}
                <small>{verdict === 'supported' ? 'HYPOTHESIS SUPPORTED' : 'HYPOTHESIS REJECTED'}</small>
                {burst > 0 && (
                  <Burst key={burst} kinds={verdict === 'supported' ? ['heart', 'sparkle', 'heart'] : ['atom', 'flask']}
                    color={verdict === 'supported' ? 'var(--rose)' : 'var(--teal)'} count={12} spread={110} />
                )}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      ) : meta.kind === 'epilogue' && fallInLove ? (
        <div className={`${s.card} ${s.thanks}`}>
          <p className={`caps ${s.kicker}`}>Final Report · 최종 보고서</p>
          <p className={s.ask}>10장에서 Olive가 세운 가설을 다시 검토한 결과,</p>
          <p className={s.callback}>“{fallInLove.hypothesis}”</p>
          <motion.span
            className={`stamp ${s.finalStamp}`}
            initial={{ scale: 2.4, rotate: -30, opacity: 0 }}
            whileInView={{ scale: 1, rotate: -9, opacity: 0.92 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 12, delay: 0.3 }}
          >
            기각<small>HYPOTHESIS REJECTED</small>
          </motion.span>
          <p className={s.thanksText}>사랑은, 결국 잘 끝났다.</p>
        </div>
      ) : meta.kind === 'note' ? (
        <div className={`${s.card} ${s.thanks}`}>
          <p className={`caps ${s.kicker}`}>The End</p>
          <p className={s.thanksText}>끝까지 함께 읽어 줘서 고마워요.</p>
          <p className={s.ask}>그동안 남긴 밑줄과 판정은 실험 노트에 모여 있어요.</p>
          <div className={s.endActions}>
            <Link to="/notes" className="btn primary" style={{ textDecoration: 'none' }}><NotebookPen size={18} /> 실험 노트 보기</Link>
            <Link to="/" className="btn quiet" style={{ textDecoration: 'none' }}>표지로</Link>
          </div>
        </div>
      ) : null}

      {next && (
        <button
          className={s.next}
          style={{ ['--accent' as string]: moodFor(next.order).accent }}
          onClick={() => navigate(`/ch/${next.slug}`)}
        >
          <span className={`caps ${s.nextKicker}`}>Next experiment</span>
          <span className={s.nextRow}>
            <span className={s.nextNum}>{next.kind === 'chapter' ? next.slug : next.kind === 'epilogue' ? 'E' : '✎'}</span>
            <span className={s.nextBody}>
              <span className={s.nextTitle}>{next.title}</span>
              {next.hypothesis && <span className={s.nextHyp}>{next.hypothesis}</span>}
              <span className={s.nextMeta}><Clock size={13} /> 약 {next.minutes}분</span>
            </span>
            <ArrowRight className={s.nextArrow} size={24} strokeWidth={1.75} />
          </span>
        </button>
      )}
    </section>
  )
}
