import { useEffect, useState } from 'react'
import { Sheet } from '../Sheet/Sheet'
import type { Highlight } from '../../store/reader'
import s from './Reader.module.css'

type Props = { hl: Highlight | null; onClose: () => void; onSave: (note: string) => void; onDelete: () => void }

export function NoteSheet({ hl, onClose, onSave, onDelete }: Props) {
  const [text, setText] = useState('')
  useEffect(() => setText(hl?.note ?? ''), [hl])

  return (
    <Sheet open={!!hl} onClose={onClose} title={hl?.note ? '메모 수정' : '메모 남기기'} label="Margin note">
      {hl && (
        <form
          className={s.noteForm}
          onSubmit={(e) => {
            e.preventDefault()
            onSave(text.trim())
          }}
        >
          <blockquote className={s.noteQuote} data-color={hl.color}>{hl.text}</blockquote>
          <textarea
            className={s.noteInput}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="이 문장에 대한 생각을 적어 보세요"
            rows={4}
            maxLength={500}
            autoFocus
          />
          <div className={s.noteActions}>
            {hl.note && <button type="button" className="btn quiet" onClick={onDelete}>메모 삭제</button>}
            <button type="submit" className="btn primary">저장</button>
          </div>
        </form>
      )}
    </Sheet>
  )
}
