import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bookSchema, chapterSchema } from './types'

const read = (f: string) => JSON.parse(readFileSync(new URL(`../../public/chapters/${f}`, import.meta.url), 'utf8'))
const book = bookSchema.parse(read('index.json'))

describe('chapter files', () => {
  it('lists all 25 sections in order', () => {
    expect(book.sections.map((s) => s.order)).toEqual([...Array(25).keys()])
  })

  for (const meta of book.sections) {
    it(`${meta.slug} ${meta.titleEn} is valid and covers every paragraph exactly once`, () => {
      const ch = chapterSchema.parse(read(`${meta.slug}.json`))
      const ids = ch.blocks.flatMap((b) =>
        b.type === 'email' ? b.ids : b.type === 'sms' ? b.messages.map((m) => m.id) : b.type === 'image' ? [] : [b.id],
      )
      expect(ids).toEqual(Array.from({ length: meta.paragraphs }, (_, i) => `p${String(i).padStart(3, '0')}`))
      if (meta.kind === 'chapter') expect(meta.hypothesis).toBeTruthy()
    })
  }
})
