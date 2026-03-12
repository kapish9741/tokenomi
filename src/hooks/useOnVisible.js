import { useEffect, useRef } from 'react'

// Calls `callback` when the returned ref's element scrolls into view (within `rootMargin`).
// Changing `resetKey` re-arms the observer, so it fires again if the element is still visible
// after new content loads (e.g. on a tall screen).
export function useOnVisible(callback, { enabled = true, rootMargin = '400px', resetKey } = {}) {
  const ref = useRef(null)
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  })

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && callbackRef.current(),
      { rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, rootMargin, resetKey])

  return ref
}
