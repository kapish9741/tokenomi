import { createContext, useContext, useEffect } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { usePrefersDark } from '../hooks/usePrefersDark.js'

const ThemeContext = createContext(null)

const THEME_COLORS = { light: '#ffffff', dark: '#0b0b0b' }

function applyTheme(choice) {
  const root = document.documentElement
  if (choice) root.dataset.theme = choice
  else delete root.dataset.theme
  // Keep the mobile browser toolbar in step with a manual choice.
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    const own = meta.media.includes('dark') ? THEME_COLORS.dark : THEME_COLORS.light
    meta.content = choice ? THEME_COLORS[choice] : own
  }
}

export function ThemeProvider({ children }) {
  // null = follow the system setting; 'light' | 'dark' = the user's manual choice
  const [stored, setStored] = useLocalStorage('tokenomi:theme', null)
  const choice = stored === 'light' || stored === 'dark' ? stored : null
  const prefersDark = usePrefersDark()
  const theme = choice ?? (prefersDark ? 'dark' : 'light')

  useEffect(() => {
    applyTheme(choice)
  }, [choice])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    // Apply before re-rendering so charts read the new colors on this render.
    applyTheme(next)
    setStored(next)
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
