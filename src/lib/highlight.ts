import type { Highlight } from '../store/reader'

export type Segment = { text: string; hl?: Highlight }

/**
 * Re-anchor a saved highlight to the paragraph text. Offsets are tried first; if the text
 * under them no longer matches (re-translated paragraph), the saved snippet is searched for.
 * Returns null when the highlight can't be placed ("lost") rather than marking the wrong words.
 */
export function anchor(text: string, h: Highlight): { start: number; end: number } | null {
  if (text.slice(h.start, h.end) === h.text) return { start: h.start, end: h.end }
  const i = text.indexOf(h.text)
  return i >= 0 ? { start: i, end: i + h.text.length } : null
}

export function segments(text: string, hls: Highlight[]): Segment[] {
  if (!hls.length) return [{ text }]
  const placed = hls
    .map((h) => ({ h, a: anchor(text, h) }))
    .filter((x): x is { h: Highlight; a: { start: number; end: number } } => !!x.a)
    .sort((a, b) => a.a.start - b.a.start)
  const out: Segment[] = []
  let at = 0
  for (const { h, a } of placed) {
    if (a.start < at) continue // overlapping leftovers: keep the earlier one
    if (a.start > at) out.push({ text: text.slice(at, a.start) })
    out.push({ text: text.slice(a.start, a.end), hl: h })
    at = a.end
  }
  if (at < text.length) out.push({ text: text.slice(at) })
  return out
}

/** Character offset of (node, offset) inside root, counting only text. */
export function textOffset(root: Node, node: Node, offset: number) {
  const r = document.createRange()
  r.setStart(root, 0)
  r.setEnd(node, offset)
  return r.toString().length
}

/** Trim whitespace from both ends of a [start, end) range of text. */
export function trimRange(text: string, start: number, end: number) {
  while (start < end && /\s/.test(text[start])) start++
  while (end > start && /\s/.test(text[end - 1])) end--
  return { start, end }
}
