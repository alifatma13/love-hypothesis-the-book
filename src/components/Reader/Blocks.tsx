import { memo, useState } from 'react'
import { motion } from 'motion/react'
import { Bookmark, Paperclip, PencilLine } from 'lucide-react'
import type { EmailBlock, ImageBlock, ProseBlock, SmsBlock } from '../../content/types'
import type { Highlight } from '../../store/reader'
import { segments } from '../../lib/highlight'
import { imgUrl } from '../../content/load'
import { Polaroid } from '../Polaroid'
import s from './Blocks.module.css'

type ProseProps = {
  block: ProseBlock
  hls: Highlight[]
  english: boolean
  animateEn: boolean
  bookmarked: boolean
  onNote: (h: Highlight) => void
}

export const Paragraph = memo(function Paragraph({ block, hls, english, animateEn, bookmarked, onNote }: ProseProps) {
  const noted = hls.filter((h) => h.note)
  return (
    <div className={s.para} data-pid={block.id}>
      {bookmarked && <Bookmark className={s.ribbon} size={16} fill="currentColor" strokeWidth={1.5} aria-label="북마크" />}
      <p className={s.prose} data-ko>
        {segments(block.text, hls).map((seg, i) =>
          seg.hl ? (
            <mark key={i} className={s.mark} data-color={seg.hl.color} data-hl={seg.hl.id} tabIndex={0}>
              {seg.text}
            </mark>
          ) : (
            seg.text
          ),
        )}
        {noted.map((h) => (
          <button key={h.id} className={s.noteDot} onClick={() => onNote(h)} aria-label="메모 보기" data-interactive>
            <PencilLine size={13} strokeWidth={2} />
          </button>
        ))}
      </p>
      {noted.length > 0 && (
        <aside className={s.marginNotes} aria-hidden="true">
          {noted.map((h, i) => (
            <button key={h.id} className={s.marginNote} style={{ rotate: `${i % 2 ? 1.5 : -2}deg` }} onClick={() => onNote(h)} tabIndex={-1} data-interactive>
              {h.note}
            </button>
          ))}
        </aside>
      )}
      {english && (
        <motion.p
          className={s.en}
          lang="en"
          initial={animateEn ? { opacity: 0, height: 0 } : false}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.25 }}
        >
          {block.en}
        </motion.p>
      )}
    </div>
  )
})

const HEADER_ORDER = ['from', 'to', 'cc', 'subject'] as const

export function EmailCard({ block }: { block: EmailBlock }) {
  return (
    <motion.figure
      className={s.email}
      data-pid={block.id}
      lang="en"
      initial={{ opacity: 0, y: 28, rotate: -1.5 }}
      whileInView={{ opacity: 1, y: 0, rotate: -0.4 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ type: 'spring', stiffness: 160, damping: 20 }}
    >
      <Paperclip className={s.clip} size={34} strokeWidth={1.5} aria-hidden="true" />
      <div className={s.emailHead}>
        <span className={`caps ${s.emailKicker}`}>이메일</span>
        {block.time && <time className={s.emailTime}>{block.time}</time>}
      </div>
      <dl className={s.headers}>
        {HEADER_ORDER.filter((k) => block.headers[k]).map((k) => (
          <div key={k}>
            <dt>{k === 'subject' ? 'Subject' : k.toUpperCase()}</dt>
            <dd>{block.headers[k]}</dd>
          </div>
        ))}
      </dl>
      <div className={s.emailBody}>
        {block.body.map((line, i) => <p key={i}>{line}</p>)}
      </div>
    </motion.figure>
  )
}

const AVATAR: Record<string, string> = { Adam: '#172A3A', Anh: '#E8A15D', Malcolm: '#4F9F7A', Jeremy: '#7B6CB0' }

export function SmsThread({ block }: { block: SmsBlock }) {
  const [read, setRead] = useState(false)
  const lastMine = [...block.messages].reverse().find((m) => m.me)?.id
  return (
    <motion.div
      className={s.chat}
      lang="en"
      onViewportEnter={() => setTimeout(() => setRead(true), 1400)}
      viewport={{ once: true, margin: '0px 0px -20% 0px' }}
    >
      {block.messages.map((m, i) => {
        const prev = block.messages[i - 1]
        const next = block.messages[i + 1]
        const firstOfRun = !prev || prev.sender !== m.sender
        const lastOfRun = !next || next.sender !== m.sender
        return (
          <motion.div
            key={m.id}
            data-pid={m.id}
            className={`${s.msg} ${m.me ? s.me : s.them}`}
            data-first={firstOfRun}
            data-last={lastOfRun}
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ type: 'spring', stiffness: 520, damping: 30, delay: Math.min(i, 6) * 0.05 }}
            style={{ transformOrigin: m.me ? '100% 100%' : '0% 100%' }}
          >
            {!m.me && (
              <span className={s.avatar} style={{ background: AVATAR[m.sender] ?? '#5A6B78', visibility: firstOfRun ? 'visible' : 'hidden' }} aria-hidden="true">
                {m.sender[0]}
              </span>
            )}
            <div className={s.msgCol}>
              {!m.me && firstOfRun && <span className={s.sender}>{m.sender}</span>}
              <div className={s.bubbleRow}>
                {m.me && m.id === lastMine && !read && <span className={s.unread} aria-hidden="true">1</span>}
                <p className={s.bubble}>{m.body}</p>
              </div>
            </div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

export function InlineImage({ block }: { block: ImageBlock }) {
  if (block.style === 'cinema') {
    return (
      <figure className={s.cinema}>
        <div className={s.letterbox}>
          <img src={imgUrl(block.src)} alt="" loading="lazy" decoding="async" />
          <span className={s.timecode}>01:12:44</span>
        </div>
        <figcaption>{block.caption}</figcaption>
      </figure>
    )
  }
  return (
    <div className={s.inlinePhoto}>
      <Polaroid img={block} caption={block.caption} tilt={2.5} tape="pink" />
    </div>
  )
}
