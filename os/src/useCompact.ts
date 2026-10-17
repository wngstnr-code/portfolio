import { useEffect, useState } from 'react'

// True on phone-sized and short landscape screens, where windows open full screen.
// Keep in sync with the `(max-width: 700px), (max-height: 500px)` media query in index.css.
const QUERY = '(max-width: 700px), (max-height: 500px)'

export function useCompact() {
  const [compact, setCompact] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const onChange = () => setCompact(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return compact
}

// The window's size, kept up to date so windows can be refitted when the screen turns or resizes
export function useViewport() {
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return size
}

// Touch screens can't double-click comfortably, so icons open on a single tap there
export const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches

// The OS runs standalone (not inside the 3D monitor iframe)
export const isStandalone = window.parent === window
