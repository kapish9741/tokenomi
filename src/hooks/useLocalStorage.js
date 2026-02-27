import { useEffect, useState } from 'react'

function readValue(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? initialValue : JSON.parse(raw)
  } catch {
    return initialValue
  }
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readValue(key, initialValue))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be unavailable (private mode, quota) — keep in-memory state.
    }
  }, [key, value])

  return [value, setValue]
}
