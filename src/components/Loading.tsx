import { FlaskConical } from 'lucide-react'

export function Loading() {
  return (
    <div role="status" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', color: 'var(--ink-soft)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-label)', fontSize: 14 }}>
        <FlaskConical size={20} strokeWidth={1.75} style={{ color: 'var(--teal)' }} />
        실험 준비 중…
      </div>
    </div>
  )
}
