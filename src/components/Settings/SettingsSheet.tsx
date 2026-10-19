import { flushSync } from 'react-dom'
import { Minus, Plus } from 'lucide-react'
import { Sheet } from '../Sheet/Sheet'
import { useUi } from '../../store/ui'
import { useReader, type BodyFont, type Theme } from '../../store/reader'
import { prefersReducedMotionNow } from '../../motion/useReducedMotion'
import s from './Settings.module.css'

const THEMES: { id: Theme; name: string; sub: string }[] = [
  { id: 'auto', name: '자동', sub: '기기 설정' },
  { id: 'day', name: '종이', sub: '밝은 낮' },
  { id: 'sepia', name: '커피', sub: '미색' },
  { id: 'night', name: '실험실 밤', sub: '어두운' },
]
const FONTS: { id: BodyFont; name: string; family: string }[] = [
  { id: 'gowun', name: '고운 바탕', family: '"Gowun Batang", serif' },
  { id: 'noto', name: '노토 세리프', family: '"Noto Serif KR", serif' },
  { id: 'pretendard', name: '프리텐다드', family: '"Pretendard Variable", sans-serif' },
]

function Segmented<T extends number>({ value, options, onChange, label }: {
  value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; label: string
}) {
  return (
    <div className={s.segmented} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}>{o.t}</button>
      ))}
    </div>
  )
}

function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button className={s.switchRow} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>
        <span className={s.rowTitle}>{label}</span>
        <span className={s.hint}>{hint}</span>
      </span>
      <span className={s.switch} data-on={on} aria-hidden="true"><span /></span>
    </button>
  )
}

export function SettingsSheet() {
  const open = useUi((u) => u.sheet === 'settings')
  const openSheet = useUi((u) => u.openSheet)
  const st = useReader((r) => r.settings)
  const set = useReader((r) => r.setSetting)

  // Theme change spreads from the tapped swatch as a circle (View Transitions), or just cross-fades.
  const pickTheme = (theme: Theme, e: React.MouseEvent) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (!doc.startViewTransition || prefersReducedMotionNow()) return set('theme', theme)
    const r = document.documentElement.style
    r.setProperty('--vt-x', `${e.clientX}px`)
    r.setProperty('--vt-y', `${e.clientY}px`)
    doc.startViewTransition(() => flushSync(() => set('theme', theme)))
  }

  return (
    <Sheet open={open} onClose={() => openSheet(null)} title="읽기 설정" label="Reading conditions">
      <p className={s.preview} lang="ko">
        Olive는 커피를 한 모금 마시고 가설을 다시 읽었다. 이번 실험은 분명 성공할 것이다.
      </p>

      <section className={s.row}>
        <h3 className={s.rowTitle}>글자 크기</h3>
        <div className={s.stepper}>
          <button className="icon-btn" aria-label="글자 작게" disabled={st.fontSize === 0} onClick={() => set('fontSize', st.fontSize - 1)}>
            <Minus size={18} />
          </button>
          <div className={s.dots} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <span key={i} data-on={i <= st.fontSize} />)}
          </div>
          <button className="icon-btn" aria-label="글자 크게" disabled={st.fontSize === 4} onClick={() => set('fontSize', st.fontSize + 1)}>
            <Plus size={18} />
          </button>
        </div>
      </section>

      <section className={s.row}>
        <h3 className={s.rowTitle}>줄 간격</h3>
        <Segmented label="줄 간격" value={st.leading} onChange={(v) => set('leading', v)}
          options={[{ v: 0, t: '좁게' }, { v: 1, t: '보통' }, { v: 2, t: '넓게' }]} />
      </section>

      <section className={`${s.row} ${s.wideOnly}`}>
        <h3 className={s.rowTitle}>본문 너비</h3>
        <Segmented label="본문 너비" value={st.width} onChange={(v) => set('width', v)}
          options={[{ v: 0, t: '좁게' }, { v: 1, t: '보통' }, { v: 2, t: '넓게' }]} />
      </section>

      <section className={s.block}>
        <h3 className={s.rowTitle}>글꼴</h3>
        <div className={s.fonts} role="radiogroup" aria-label="글꼴">
          {FONTS.map((f) => (
            <button key={f.id} role="radio" aria-checked={st.font === f.id} onClick={() => set('font', f.id)}>
              <span style={{ fontFamily: f.family }} className={s.fontSample}>가나다</span>
              <span className={s.fontName}>{f.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={s.block}>
        <h3 className={s.rowTitle}>배경</h3>
        <div className={s.themes} role="radiogroup" aria-label="배경">
          {THEMES.map((t) => (
            <button key={t.id} role="radio" aria-checked={st.theme === t.id} onClick={(e) => pickTheme(t.id, e)}>
              <span className={s.swatch} data-theme-swatch={t.id} aria-hidden="true">가</span>
              <span className={s.fontName}>{t.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={s.block}>
        <Switch on={st.showEnglish} onChange={(v) => set('showEnglish', v)}
          label="원문 함께 보기" hint="문단마다 영어 원문을 아래에 보여 줘요" />
        <Switch on={st.reduceMotion} onChange={(v) => set('reduceMotion', v)}
          label="움직임 줄이기" hint="애니메이션 없이 바로 보여 줘요" />
      </section>
    </Sheet>
  )
}
