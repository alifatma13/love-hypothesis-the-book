import { use } from 'react'
import type { Book, Chapter } from './types'

const base = import.meta.env.BASE_URL
const chapterCache = new Map<string, Promise<Chapter>>()
let bookPromise: Promise<Book> | null = null

async function getJson(path: string) {
  const res = await fetch(base + path)
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return res.json()
}

// Validation runs in dev only (the zod schemas never ship); the test suite checks every file too.
async function check<T>(data: unknown, which: 'book' | 'chapter'): Promise<T> {
  if (!import.meta.env.DEV) return data as T
  const { bookSchema, chapterSchema } = await import('./types')
  return (which === 'book' ? bookSchema : chapterSchema).parse(data) as T
}

export function loadBook(): Promise<Book> {
  bookPromise ??= getJson('chapters/index.json').then((d) => check<Book>(d, 'book'))
  return bookPromise
}

export function loadChapter(slug: string): Promise<Chapter> {
  let p = chapterCache.get(slug)
  if (!p) {
    p = getJson(`chapters/${slug}.json`).then((d) => check<Chapter>(d, 'chapter'))
    p.catch(() => chapterCache.delete(slug))
    chapterCache.set(slug, p)
  }
  return p
}

/** Prefetch the next chapter so turning the page is instant. */
export const prefetchChapter = (slug: string) => void loadChapter(slug).catch(() => {})

/** Suspense-friendly readers. */
export const useBook = () => use(loadBook())
export const useChapter = (slug: string) => use(loadChapter(slug))

export const imgUrl = (src: string) => base + src
