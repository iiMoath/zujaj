import './glass.css'
import { useEffect, useMemo, useState, type TransitionEvent } from 'react'
import { cx } from './utils'

export interface GlassCounterProps {
  /** The number to show. */
  value: number
  /** Passed to `Intl.NumberFormat`. Defaults to the browser language. */
  locales?: string | string[]
  /** Extra `Intl.NumberFormat` options. Decimals default to at most 2. */
  format?: Intl.NumberFormatOptions
  className?: string
}

const STRIP = Array.from({ length: 30 }, (_, i) => i % 10)

/** One digit of the counter: a column of 0–9 that rolls like a drum. */
function Drum({ digit }: { digit: number }) {
  const [offset, setOffset] = useState(digit)
  const [logical, setLogical] = useState(digit)
  const [instant, setInstant] = useState(false)

  // Adjust state during render when the digit changes: roll forward to it, like an odometer.
  if (digit !== logical) {
    const delta = (digit - logical + 10) % 10
    setLogical(digit)
    setOffset((o) => (o + delta) % STRIP.length)
  }

  // Once settled past the first ten entries, silently rewind to the identical digit above.
  useEffect(() => {
    if (!instant) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setInstant(false))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [instant])

  const onTransitionEnd = (event: TransitionEvent<HTMLSpanElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return
    if (offset >= 10 && !instant) {
      setInstant(true)
      setOffset(offset % 10)
    }
  }

  return (
    <span className="z-drum relative inline-block h-[1em] overflow-hidden align-top leading-none" style={{ width: '1ch' }}>
      <span
        aria-hidden="true"
        onTransitionEnd={onTransitionEnd}
        className={cx(
          'z-drum-strip block will-change-transform',
          !instant &&
            'transition-transform duration-[720ms] ease-[cubic-bezier(0.2,0.9,0.25,1)] motion-reduce:transition-none motion-reduce:duration-0',
        )}
        style={{ transform: `translate3d(0, calc(${-offset} * 1em), 0)` }}
      >
        {STRIP.map((d, i) => (
          <span key={i} className="z-drum-digit block h-[1em] text-center leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * A number whose digits roll on drums when the value changes.
 * Reads as plain text to screen readers and copies as the formatted number.
 */
export function GlassCounter({ value, locales, format, className }: GlassCounterProps) {
  const text = useMemo(
    () => new Intl.NumberFormat(locales, { maximumFractionDigits: 2, ...format }).format(value),
    [value, locales, format],
  )
  const chars = Array.from(text)

  return (
    <span className={cx('z-counter tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="z-counter-row">
        {chars.map((ch, i) => {
          const code = ch.codePointAt(0) ?? 0
          if (code >= 48 && code <= 57) return <Drum key={i} digit={code - 48} />
          return (
            <span key={i} className="z-counter-sep">
              {ch}
            </span>
          )
        })}
      </span>
    </span>
  )
}
