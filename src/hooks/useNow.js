import { useEffect, useState } from 'react'

// Re-renders every `interval` ms — for relative times like "Updated 2m ago".
export function useNow(interval = 15_000) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(timer)
  }, [interval])

  return now
}
