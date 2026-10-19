import { useParams } from 'react-router'
import { useBook } from '../../content/load'
import { RouteError } from '../Root'
import { Reader } from './Reader'

export function ChapterRoute() {
  const { slug = '' } = useParams()
  const book = useBook()
  if (!book.sections.some((x) => x.slug === slug)) return <RouteError />
  return <Reader key={slug} slug={slug} />
}
