import { create } from 'zustand'

export type Sheet = null | 'settings' | 'contents'
type Toast = { id: number; text: string; tone?: 'love' | 'plain' }

type Ui = {
  sheet: Sheet
  openSheet: (s: Sheet) => void
  toasts: Toast[]
  toast: (text: string, tone?: Toast['tone']) => void
  dismiss: (id: number) => void
}

let n = 0
export const useUi = create<Ui>()((set) => ({
  sheet: null,
  openSheet: (sheet) => set({ sheet }),
  toasts: [],
  toast: (text, tone = 'plain') => {
    const id = ++n
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2400)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
