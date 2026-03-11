import { useSyncExternalStore } from 'react'

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function subscribe(onChange) {
  darkQuery.addEventListener('change', onChange)
  return () => darkQuery.removeEventListener('change', onChange)
}

// Tracks the system light/dark setting live.
export function usePrefersDark() {
  return useSyncExternalStore(subscribe, () => darkQuery.matches)
}
