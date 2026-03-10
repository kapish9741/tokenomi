import { useMemo, useSyncExternalStore } from 'react'

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function subscribe(onChange) {
  darkQuery.addEventListener('change', onChange)
  return () => darkQuery.removeEventListener('change', onChange)
}

export function usePrefersDark() {
  return useSyncExternalStore(subscribe, () => darkQuery.matches)
}

// Charts take colors as props, not CSS, so read the theme's custom properties
// and re-read them whenever the system theme flips.
export function useThemeColors() {
  const dark = usePrefersDark()
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    const read = (name) => style.getPropertyValue(name).trim()
    return {
      dark,
      bg: read('--bg'),
      accent: read('--accent'),
      rule: read('--rule'),
      border: read('--border-input'),
      muted: read('--muted-cell'),
    }
  }, [dark])
}
