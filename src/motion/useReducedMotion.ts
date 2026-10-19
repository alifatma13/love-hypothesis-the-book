import { useSyncExternalStore } from 'react'
import { useReader } from '../store/reader'

const query = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

function subscribe(cb: () => void) {
  query?.addEventListener('change', cb)
  return () => query?.removeEventListener('change', cb)
}

/** One source of truth: the phone's setting OR the in-app "움직임 줄이기" switch. */
export function useReducedMotion() {
  const system = useSyncExternalStore(subscribe, () => !!query?.matches, () => false)
  const pref = useReader((s) => s.settings.reduceMotion)
  return system || pref
}

export const prefersReducedMotionNow = () =>
  !!query?.matches || useReader.getState().settings.reduceMotion
