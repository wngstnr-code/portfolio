import { useEffect, useState } from 'react'

// True on phone-sized screens, where windows open full screen and icons open on a single tap
const QUERY = '(max-width: 700px)'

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

// The OS runs standalone (not inside the 3D monitor iframe)
export const isStandalone = window.parent === window
