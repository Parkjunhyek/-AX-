import { useEffect, useRef } from 'react'
export function useTicker(cb: () => void, ms = 1000) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => { const t = setInterval(() => ref.current(), ms); return () => clearInterval(t) }, [ms])
}
export const rnd = (min: number, max: number) => min + Math.random() * (max - min)
export const fmtTime = (d = new Date()) => d.toLocaleTimeString('ko-KR', { hour12: false })
