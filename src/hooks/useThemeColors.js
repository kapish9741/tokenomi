import { useMemo } from 'react'
import { useTheme } from '../context/ThemeContext.jsx'

// Charts take colors as props, not CSS, so read the theme's custom properties
// and re-read them whenever the active theme changes.
export function useThemeColors() {
  const { theme } = useTheme()
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    const read = (name) => style.getPropertyValue(name).trim()
    return {
      theme,
      bg: read('--bg'),
      accent: read('--accent'),
      rule: read('--rule'),
      border: read('--border-input'),
      muted: read('--muted-cell'),
      gain: read('--gain'),
      loss: read('--loss'),
    }
  }, [theme])
}
