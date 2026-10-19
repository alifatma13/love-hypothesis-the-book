import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type Theme = 'auto' | 'day' | 'sepia' | 'night'
export type BodyFont = 'gowun' | 'noto' | 'pretendard'
export type HlColor = 'blush' | 'butter' | 'sage' | 'sky'
export type Verdict = 'supported' | 'rejected'

export type Settings = {
  fontSize: number // 0..4
  leading: number // 0..2
  width: number // 0..2
  theme: Theme
  font: BodyFont
  showEnglish: boolean
  reduceMotion: boolean
}

export type Highlight = {
  id: string
  slug: string
  pid: string
  start: number
  end: number
  text: string
  color: HlColor
  note?: string
  at: number
}

export type Bookmark = { id: string; slug: string; pid: string; snippet: string; at: number }
export type ChapterProgress = { pct: number; pid: string; done: boolean; at: number }

type State = {
  settings: Settings
  last: { slug: string; pid: string } | null
  progress: Record<string, ChapterProgress>
  bookmarks: Bookmark[]
  highlights: Highlight[]
  verdicts: Record<string, Verdict>
  seen: Record<string, true>
}

type Actions = {
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  savePosition: (slug: string, pid: string, pct: number) => void
  markDone: (slug: string) => void
  toggleBookmark: (b: Omit<Bookmark, 'id' | 'at'>) => boolean
  removeBookmark: (id: string) => void
  addHighlight: (h: Omit<Highlight, 'id' | 'at'>) => string
  updateHighlight: (id: string, patch: Partial<Pick<Highlight, 'color' | 'note'>>) => void
  removeHighlight: (id: string) => void
  setVerdict: (slug: string, v: Verdict) => void
  markSeen: (slug: string) => void
  importData: (data: unknown) => boolean
  resetProgress: () => void
}

export const defaultSettings: Settings = {
  fontSize: 2,
  leading: 1,
  width: 1,
  theme: 'auto',
  font: 'gowun',
  showEnglish: false,
  reduceMotion: false,
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

// localStorage can throw (private windows, blocked storage). The app still works, it just forgets.
const safeStorage = createJSONStorage(() => ({
  getItem: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* ignore */ } },
  removeItem: (k: string) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}))

export const useReader = create<State & Actions>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      last: null,
      progress: {},
      bookmarks: [],
      highlights: [],
      verdicts: {},
      seen: {},

      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

      savePosition: (slug, pid, pct) =>
        set((s) => {
          const prev = s.progress[slug]
          return {
            last: { slug, pid },
            progress: {
              ...s.progress,
              [slug]: { pct: Math.max(0, Math.min(1, pct)), pid, done: prev?.done || pct > 0.985, at: Date.now() },
            },
          }
        }),

      markDone: (slug) =>
        set((s) => ({
          progress: { ...s.progress, [slug]: { ...(s.progress[slug] ?? { pid: 'p000', at: Date.now() }), pct: 1, done: true } },
        })),

      toggleBookmark: (b) => {
        const existing = get().bookmarks.find((x) => x.slug === b.slug && x.pid === b.pid)
        if (existing) {
          set((s) => ({ bookmarks: s.bookmarks.filter((x) => x.id !== existing.id) }))
          return false
        }
        set((s) => ({ bookmarks: [...s.bookmarks, { ...b, id: uid(), at: Date.now() }] }))
        return true
      },
      removeBookmark: (id) => set((s) => ({ bookmarks: s.bookmarks.filter((x) => x.id !== id) })),

      addHighlight: (h) => {
        const id = uid()
        set((s) => ({
          // A new highlight replaces any it overlaps in the same paragraph.
          highlights: [
            ...s.highlights.filter((x) => !(x.slug === h.slug && x.pid === h.pid && x.start < h.end && h.start < x.end)),
            { ...h, id, at: Date.now() },
          ],
        }))
        return id
      },
      updateHighlight: (id, patch) =>
        set((s) => ({ highlights: s.highlights.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeHighlight: (id) => set((s) => ({ highlights: s.highlights.filter((x) => x.id !== id) })),

      setVerdict: (slug, v) => set((s) => ({ verdicts: { ...s.verdicts, [slug]: v } })),
      markSeen: (slug) => set((s) => (s.seen[slug] ? s : { seen: { ...s.seen, [slug]: true } })),

      importData: (data) => {
        const d = data as Partial<State> | null
        if (!d || typeof d !== 'object' || !Array.isArray(d.highlights) || !Array.isArray(d.bookmarks)) return false
        set((s) => ({
          highlights: d.highlights ?? s.highlights,
          bookmarks: d.bookmarks ?? s.bookmarks,
          verdicts: d.verdicts ?? s.verdicts,
          progress: d.progress ?? s.progress,
          last: d.last ?? s.last,
        }))
        return true
      },
      resetProgress: () => set({ progress: {}, last: null, seen: {} }),
    }),
    {
      name: 'lh-reader',
      version: 1,
      storage: safeStorage,
      partialize: ({ settings, last, progress, bookmarks, highlights, verdicts, seen }) => ({
        settings, last, progress, bookmarks, highlights, verdicts, seen,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        return { ...current, ...p, settings: { ...defaultSettings, ...(p.settings ?? {}) } }
      },
    },
  ),
)
