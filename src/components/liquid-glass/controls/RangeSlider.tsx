import '../glass.css'
import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { GlassSurface } from '../glass-core'
import { clamp, cx } from '../utils'

export type RangeIcon = 'moon' | 'sun'

export interface RangeSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Built-in `moon` / `sun`, or any node. */
  startIcon?: RangeIcon | ReactNode
  endIcon?: RangeIcon | ReactNode
  disabled?: boolean
  className?: string
}

function BuiltInIcon({ name }: { name: RangeIcon }) {
  if (name === 'sun') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.3 8.3 0 1 0 10.5 10.5Z" />
    </svg>
  )
}

function renderIcon(icon: RangeIcon | ReactNode) {
  if (icon === 'moon' || icon === 'sun') return <BuiltInIcon name={icon as RangeIcon} />
  return icon
}

/**
 * A horizontal glass slider. Drag it with a pointer or use the arrow keys;
 * the clear glass thumb bends the fill that passes under it.
 */
export function RangeSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  startIcon,
  endIcon,
  disabled = false,
  className,
}: RangeSliderProps) {
  const labelId = useId()
  const railRef = useRef<HTMLSpanElement | null>(null)
  const dragging = useRef<number | null>(null)

  const safe = clamp(value, min, max)
  const percent = max === min ? 0 : ((safe - min) / (max - min)) * 100
  const decimals = step < 1 ? Math.min(2, Math.ceil(-Math.log10(step))) : 0

  const setFromPointer = (clientX: number) => {
    const rail = railRef.current
    if (!rail) return
    const rect = rail.getBoundingClientRect()
    if (rect.width <= 0) return
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
    const raw = min + ratio * (max - min)
    const snapped = Math.round((raw - min) / step) * step + min
    const next = clamp(Number(snapped.toFixed(decimals + 2)), min, max)
    if (next !== safe) onChange(next)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus()
    dragging.current = event.pointerId
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
    setFromPointer(event.clientX)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current !== event.pointerId) return
    setFromPointer(event.clientX)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current !== event.pointerId) return
    dragging.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const big = Math.max(step, (max - min) / 10)
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = safe + step
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = safe - step
    else if (event.key === 'PageUp') next = safe + big
    else if (event.key === 'PageDown') next = safe - big
    else if (event.key === 'Home') next = min
    else if (event.key === 'End') next = max
    if (next === null) return
    event.preventDefault()
    onChange(clamp(Number(next.toFixed(decimals + 2)), min, max))
  }

  return (
    <div className={cx('w-full', className)}>
      <div className="mb-2 flex items-baseline justify-between px-1">
        <span id={labelId} className="text-[14px] font-medium text-neutral-900 dark:text-white">
          {label}
        </span>
        <span className="text-[13px] font-medium text-neutral-500 tabular-nums dark:text-neutral-400" aria-hidden="true">
          {safe.toFixed(decimals)}%
        </span>
      </div>

      <GlassSurface
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={labelId}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={safe}
        aria-valuetext={`${safe.toFixed(decimals)}%`}
        aria-disabled={disabled || undefined}
        material="frosted"
        tint={0.4}
        refraction={0.32}
        blur={9}
        elevation="flat"
        className={cx(
          'z-slider z-focusable relative flex h-12 w-full touch-none items-center rounded-full select-none',
          disabled ? 'pointer-events-none opacity-50' : 'cursor-pointer',
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        {startIcon != null && (
          <span className="pointer-events-none absolute left-[15px] inline-flex size-[18px] items-center justify-center text-neutral-500 [&_svg]:size-[18px] dark:text-neutral-300">
            {renderIcon(startIcon)}
          </span>
        )}
        {endIcon != null && (
          <span className="pointer-events-none absolute right-[15px] inline-flex size-[18px] items-center justify-center text-neutral-600 [&_svg]:size-[18px] dark:text-neutral-200">
            {renderIcon(endIcon)}
          </span>
        )}

        {/* The rail the thumb travels along; its ends sit 48px in, clear of the icons. */}
        <span ref={railRef} aria-hidden="true" className="pointer-events-none absolute inset-x-12 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-black/[0.09] dark:bg-white/[0.12]">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#0b3fb8] via-[#0a6cff] to-[#5aa9ff]"
            style={{ width: `${percent}%` }}
          />
        </span>

        {/* Thumb: a clear glass bead. Its centre follows the rail. */}
        <GlassSurface
          as="span"
          aria-hidden="true"
          material="clear"
          tint={0.55}
          refraction={0.58}
          blur={0.6}
          elevation="flat"
          className="pointer-events-none absolute top-1/2 size-[30px] rounded-full bg-white/80 dark:bg-neutral-200/90"
          style={{ left: `calc(3rem + (100% - 6rem) * ${percent / 100} - 15px)`, transform: 'translateY(-50%)' }}
        />
      </GlassSurface>
    </div>
  )
}
