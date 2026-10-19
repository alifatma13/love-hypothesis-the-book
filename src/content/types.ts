import { z } from 'zod'

const image = z.object({
  src: z.string(),
  w: z.number(),
  h: z.number(),
  credit: z.string(),
  caption: z.string().optional(),
})

const prose = z.object({ type: z.literal('prose'), id: z.string(), text: z.string().min(1), en: z.string() })
const email = z.object({
  type: z.literal('email'),
  id: z.string(),
  ids: z.array(z.string()),
  time: z.string().nullable().optional(),
  headers: z.record(z.string(), z.string()),
  body: z.array(z.string()),
})
const sms = z.object({
  type: z.literal('sms'),
  id: z.string(),
  messages: z.array(z.object({ id: z.string(), sender: z.string(), me: z.boolean(), body: z.string() })).min(1),
})
const inlineImage = image.extend({
  type: z.literal('image'),
  id: z.string(),
  style: z.enum(['polaroid', 'cinema']),
  caption: z.string(),
})

export const blockSchema = z.discriminatedUnion('type', [prose, email, sms, inlineImage])

export const sectionMetaSchema = z.object({
  slug: z.string().regex(/^\d\d$/),
  order: z.number(),
  kind: z.enum(['prologue', 'chapter', 'epilogue', 'note']),
  title: z.string(),
  titleEn: z.string(),
  hypothesis: z.string().nullable(),
  hypothesisEn: z.string().nullable(),
  paragraphs: z.number(),
  chars: z.number(),
  minutes: z.number(),
  image: image.nullable(),
})

export const chapterSchema = sectionMetaSchema.extend({ blocks: z.array(blockSchema).min(1) })

export const bookSchema = z.object({
  title: z.string(),
  titleEn: z.string(),
  author: z.string(),
  authorKo: z.string(),
  covers: z.record(z.string(), image),
  sections: z.array(sectionMetaSchema).length(25),
})

export type Block = z.infer<typeof blockSchema>
export type ProseBlock = z.infer<typeof prose>
export type EmailBlock = z.infer<typeof email>
export type SmsBlock = z.infer<typeof sms>
export type ImageBlock = z.infer<typeof inlineImage>
export type SectionMeta = z.infer<typeof sectionMetaSchema>
export type Chapter = z.infer<typeof chapterSchema>
export type Book = z.infer<typeof bookSchema>
export type Img = z.infer<typeof image>
