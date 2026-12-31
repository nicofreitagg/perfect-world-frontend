import { useEffect, useRef, useState } from 'react'
import { useEur } from '../v2/t'
import { calm } from './motion'

/** A number that runs to its new value. */
export default function Count({ to }: { to: string }) {
  const eur = useEur()
  const [n, setN] = useState(Number(to))
  const at = useRef(Number(to))
  useEffect(() => {
    const start = at.current, end = Number(to), t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = calm() ? 1 : Math.min(1, Math.max(0, (t - t0) / 600))
      at.current = start + (end - start) * (1 - Math.pow(1 - k, 3))
      setN(at.current)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{eur(n)}</>
}
