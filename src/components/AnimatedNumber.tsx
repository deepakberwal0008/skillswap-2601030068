import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  className?: string
  prefix?: string
  suffix?: string
}

export function AnimatedNumber({
  value,
  className = '',
  prefix = '',
  suffix = '',
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const [popping, setPopping] = useState(false)
  const prevRef = useRef(value)

  useEffect(() => {
    const startValue = prevRef.current
    if (startValue === value) return

    setPopping(true)
    const duration = 380
    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startValue + (value - startValue) * eased)
      setDisplayValue(current)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevRef.current = value
        window.setTimeout(() => setPopping(false), 120)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [value])

  return (
    <span
      className={`font-mono-num inline-block ${
        popping ? 'animate-value-pop' : ''
      } ${className}`}
    >
      {prefix}
      {displayValue}
      {suffix}
    </span>
  )
}
