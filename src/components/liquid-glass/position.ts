import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { clamp } from './utils'

export type Align = 'start' | 'center' | 'end'
export type Side = 'top' | 'bottom'

export interface PanelPlacement {
  top: number
  left: number
  side: Side
}

interface PlaceOptions {
  align?: Align
  side?: Side | 'auto'
  gap?: number
  padding?: number
  viewport?: { width: number; height: number }
}

export function placePanel(
  anchor: Pick<DOMRect, 'top' | 'left' | 'right' | 'bottom' | 'width' | 'height'>,
  panel: { width: number; height: number },
  options: PlaceOptions = {},
): PanelPlacement {
  const { align = 'start', side: wanted = 'auto', gap = 8, padding = 8 } = options
  const vw = options.viewport?.width ?? window.innerWidth
  const vh = options.viewport?.height ?? window.innerHeight

  const roomBelow = vh - padding - (anchor.bottom + gap)
  const roomAbove = anchor.top - gap - padding
  let side: Side
  if (wanted === 'auto') side = panel.height <= roomBelow || roomBelow >= roomAbove ? 'bottom' : 'top'
  else if (wanted === 'bottom') side = panel.height <= roomBelow || roomAbove < panel.height ? 'bottom' : 'top'
  else side = panel.height <= roomAbove || roomBelow < panel.height ? 'top' : 'bottom'

  const top =
    side === 'bottom'
      ? Math.min(anchor.bottom + gap, Math.max(padding, vh - padding - panel.height))
      : Math.max(padding, anchor.top - gap - panel.height)

  let left: number
  if (align === 'start') left = anchor.left
  else if (align === 'end') left = anchor.right - panel.width
  else left = anchor.left + anchor.width / 2 - panel.width / 2
  left = clamp(left, padding, Math.max(padding, vw - padding - panel.width))

  return { top, left, side }
}

/**
 * Fixed-position coordinates for a panel anchored to a trigger. The panel is reset to
 * the top-left until it has been measured, so render it hidden while `pos` is null.
 */
export function useAnchoredPosition(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  options: { align?: Align; side?: Side | 'auto'; gap?: number; centerOnAnchor?: boolean } = {},
): PanelPlacement | null {
  const { align = 'start', side = 'auto', gap = 8, centerOnAnchor = false } = options
  const [pos, setPos] = useState<PanelPlacement | null>(null)

  // The last position is kept while closed so exit motions can play where the panel stood.
  useLayoutEffect(() => {
    if (!open) return
    const anchor = anchorRef.current
    const panel = panelRef.current
    if (!anchor || !panel) return

    const update = () => {
      const rect = anchor.getBoundingClientRect()
      const size = { width: panel.offsetWidth, height: panel.offsetHeight }
      let next: PanelPlacement
      if (centerOnAnchor) {
        const padding = 8
        const vw = window.innerWidth
        const vh = window.innerHeight
        next = {
          top: Math.min(Math.max(padding, rect.top + rect.height / 2 - size.height / 2), Math.max(padding, vh - padding - size.height)),
          left: Math.min(Math.max(padding, rect.left + rect.width / 2 - size.width / 2), Math.max(padding, vw - padding - size.width)),
          side: 'bottom',
        }
      } else {
        next = placePanel(rect, size, { align, side, gap })
      }
      setPos((prev) =>
        prev && Math.abs(prev.top - next.top) < 0.5 && Math.abs(prev.left - next.left) < 0.5 && prev.side === next.side ? prev : next,
      )
    }
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(panel)
    ro?.observe(anchor)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
      ro?.disconnect()
    }
  }, [open, anchorRef, panelRef, align, side, gap, centerOnAnchor])

  return pos
}

/** Keeps a closing element mounted just long enough to play its exit motion. */
export function usePresence(open: boolean, exitMs = 200) {
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const timer = window.setTimeout(() => setMounted(false), exitMs)
    return () => window.clearTimeout(timer)
  }, [open, exitMs])
  return { visible: open || mounted, closing: !open && mounted }
}

/** Calls `onDismiss` on a pointer press outside every given element, or on Escape. */
export function useDismiss(
  active: boolean,
  onDismiss: (reason: 'outside' | 'escape') => void,
  refs: Array<RefObject<HTMLElement | null>>,
) {
  const callback = useRef(onDismiss)
  callback.current = onDismiss
  const refsRef = useRef(refs)
  refsRef.current = refs

  useEffect(() => {
    if (!active) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      const inside = refsRef.current.some((r) => r.current?.contains(target))
      if (!inside) callback.current('outside')
    }
    const onKeyDown = (event: KeyboardEvent) => {
      // A nested panel (a submenu) may have handled Escape already and called preventDefault.
      if (event.defaultPrevented) return
      if (event.key === 'Escape') {
        callback.current('escape')
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [active])
}

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

/**
 * A transform that maps `panel`'s box back onto `trigger`'s box (centres aligned,
 * each axis scaled). Use it as the first keyframe of an unfold animation.
 */
export function foldTo(trigger: Box, panel: Box): { transform: string } {
  const pw = Math.max(1, panel.width)
  const ph = Math.max(1, panel.height)
  const sx = Math.max(0.06, trigger.width / pw)
  const sy = Math.max(0.06, trigger.height / ph)
  const dx = trigger.left + trigger.width / 2 - (panel.left + pw / 2)
  const dy = trigger.top + trigger.height / 2 - (panel.top + ph / 2)
  return { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }
}

/** True while the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}
