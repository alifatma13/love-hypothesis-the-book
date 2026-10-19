import { lazy } from 'react'
import { createHashRouter } from 'react-router'
import { Root, RouteError } from './components/Root'
import { Cover } from './components/Cover/Cover'
import { ChapterRoute } from './components/Reader/ChapterRoute'

// The cover and the reader are the hot path; the list and notebook load on first visit.
const Contents = lazy(() => import('./components/Contents/Contents').then((m) => ({ default: m.Contents })))
const Notebook = lazy(() => import('./components/Notebook/Notebook').then((m) => ({ default: m.Notebook })))

export const router = createHashRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Cover /> },
      { path: 'toc', element: <Contents /> },
      { path: 'ch/:slug', element: <ChapterRoute /> },
      { path: 'notes', element: <Notebook /> },
      { path: '*', element: <RouteError /> },
    ],
  },
])
