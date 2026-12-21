import './glass.css'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { GlassSurface } from './glass-core'
import { clamp, cx, mergeRefs } from './utils'

export interface GlassTabsOption<T extends string = string> {
  value: T
  label: ReactNode
  disabled?: boolean
}

export type GlassTabsSize = 'sm' | 'md' | 'lg'

export interface GlassTabsProps<T extends string = string> {
  options: GlassTabsOption<T>[]
  value: T
  onValueChange: (value: T) => void
  /** `sm` fits phones; `lg` is the default look. */
  size?: GlassTabsSize
  'aria-label'?: string
  className?: string
}

const ROOT_PAD: Record<GlassTabsSize, string> = { sm: 'p-[3px]', md: 'p-1', lg: 'p-1' }
const OPTION_SIZE: Record<GlassTabsSize, string> = {
  sm: 'h-8 px-3.5 text-[13px]',
  md: 'h-9 px-5 text-[14px]',
  lg: 'h-10 px-6 text-[16px]',
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface Layout {
  width: number
  height: number
  rects: Rect[]
}

/**
 * Segmented control whose selection is a glass lens. Click it or drag it: the lens
 * travels between options and bends the labels that pass under its rim.
 */
export function GlassTabs<T extends string = string>({ options, value, onValueChange, size = 'lg', className, ...aria }: GlassTabsProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [layout, setLayout] = useState<Layout | null>(null)
  const [dragging, setDragging] = useState(false)
  const [pointerX, setPointerX] = useState(0)
  const drag = useRef<{ id: number; startX: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  const measure = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const rr = root.getBoundingClientRect()
    const rects = options.map((_, i) => {
      const el = buttonRefs.current[i]
      if (!el) return { left: 0, top: 0, width: 0, height: 0 }
      const r = el.getBoundingClientRect()
      return { left: r.left - rr.left, top: r.top - rr.top, width: r.width, height: r.height }
    })
    const next: Layout = { width: rr.width, height: rr.height, rects }
    setLayout((prev) => {
      if (!prev || prev.width !== next.width || prev.height !== next.height) return next
      const same = prev.rects.every(
        (r, i) => Math.abs(r.left - rects[i].left) < 0.25 && Math.abs(r.width - rects[i].width) < 0.25 && Math.abs(r.top - rects[i].top) < 0.25,
      )
      return same ? prev : next
    })
  }, [options])

  useLayoutEffect(() => {
    measure()
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    for (const b of buttonRefs.current) if (b) ro.observe(b)
    // Web fonts change label widths after first paint.
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      let alive = true
      document.fonts.ready.then(() => {
        if (alive) measure()
      })
      return () => {
        alive = false
        ro.disconnect()
      }
    }
    return () => ro.disconnect()
  }, [measure, options.length])

  const enabled = options.map((o, i) => (!o.disabled ? i : -1)).filter((i) => i >= 0)
  const activeRect = layout?.rects[activeIndex]
  const firstRect = layout?.rects[enabled[0] ?? 0]
  const lastRect = layout?.rects[enabled[enabled.length - 1] ?? 0]

  let lensLeft = activeRect?.left ?? 0
  if (dragging && layout && activeRect && firstRect && lastRect) {
    lensLeft = clamp(pointerX - activeRect.width / 2, firstRect.left, lastRect.left + lastRect.width - activeRect.width)
  }

  const nearestIndex = (x: number): number => {
    let best = activeIndex
    let bestDistance = Infinity
    for (const i of enabled) {
      const r = layout?.rects[i]
      if (!r) continue
      const d = Math.abs(r.left + r.width / 2 - x)
      if (d < bestDistance) {
        bestDistance = d
        best = i
      }
    }
    return best
  }

  const select = (index: number, focus = false) => {
    const option = options[index] as GlassTabsOption<T> | undefined
    if (!option || option.disabled) return
    if (option.value !== value) onValueChange(option.value)
    if (focus) buttonRefs.current[index]?.focus()
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    suppressClick.current = false
    drag.current = { id: event.pointerId, startX: event.clientX, moved: false }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.id !== event.pointerId || !layout) return
    if (!state.moved) {
      if (Math.abs(event.clientX - state.startX) < 5) return
      state.moved = true
      setDragging(true)
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        /* older browsers */
      }
    }
    const root = rootRef.current
    if (!root) return
    const rr = root.getBoundingClientRect()
    const x = event.clientX - rr.left
    setPointerX(x)
    const next = nearestIndex(clamp(x, 0, rr.width))
    if (next !== activeIndex) select(next)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.id !== event.pointerId) return
    drag.current = null
    if (state.moved) {
      suppressClick.current = true
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
      setDragging(false)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const pos = enabled.indexOf(index)
    let next = -1
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = enabled[(pos + 1) % enabled.length]
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = enabled[(pos - 1 + enabled.length) % enabled.length]
    else if (event.key === 'Home') next = enabled[0]
    else if (event.key === 'End') next = enabled[enabled.length - 1]
    if (next === undefined || next < 0) return
    event.preventDefault()
    select(next, true)
  }

  const inset = layout && activeRect
    ? `inset(${activeRect.top}px ${Math.max(0, layout.width - activeRect.left - activeRect.width)}px ${Math.max(0, layout.height - activeRect.top - activeRect.height)}px ${activeRect.left}px round 999px)`
    : 'inset(0 round 999px)'

  return (
    <GlassSurface
      ref={mergeRefs<HTMLElement>(rootRef)}
      role="tablist"
      aria-label={aria['aria-label']}
      material="frosted"
      tint={0.16}
      refraction={0.34}
      blur={10}
      elevation="flat"
      className={cx('z-tabs relative inline-flex max-w-full items-center rounded-full align-middle select-none', ROOT_PAD[size], className)}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        if (suppressClick.current) {
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }
      }}
    >
      {layout && activeRect && (
        <GlassSurface
          as="span"
          aria-hidden="true"
          material="clear"
          tint={0.3}
          refraction={0.6}
          blur={0.8}
          elevation="flat"
          className="z-tabs-lens pointer-events-none absolute top-0 left-0 rounded-full bg-white/60 dark:bg-white/[0.13]"
          style={{
            width: activeRect.width,
            height: activeRect.height,
            transform: `translate3d(${lensLeft}px, ${activeRect.top}px, 0)`,
          }}
        />
      )}

      {options.map((option, i) => {
        const selected = i === activeIndex
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[i] = el
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={option.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => onKeyDown(event, i)}
            className={cx(
              'z-focusable relative z-0 inline-flex cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40',
              OPTION_SIZE[size],
              selected ? 'text-neutral-900 dark:text-white' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100',
            )}
          >
            {option.label}
          </button>
        )
      })}

      {/* Crisp copies of the labels, clipped to the lens, painted above it. */}
      {layout && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" style={{ clipPath: inset, WebkitClipPath: inset }}>
          {options.map((option, i) => {
            const r = layout.rects[i]
            if (!r.width) return null
            const selected = i === activeIndex
            return (
              <span
                key={option.value}
                className={cx(
                  'absolute inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap',
                  OPTION_SIZE[size],
                  selected ? 'text-neutral-900 dark:text-white' : 'text-neutral-500 dark:text-neutral-400',
                )}
                style={{ left: r.left, top: r.top, width: r.width, height: r.height, paddingLeft: 0, paddingRight: 0 }}
              >
                {option.label}
              </span>
            )
          })}
        </span>
      )}
    </GlassSurface>
  )
}
