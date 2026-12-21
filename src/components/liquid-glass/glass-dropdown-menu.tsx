import './glass.css'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { GlassSurface, type GlassMaterial } from './glass-core'
import { handleMenuArrows, MenuItemButton, menuItems, type MenuItemButtonProps } from './menu-item'
import { foldTo, prefersReducedMotion, useAnchoredPosition, useDismiss, usePresence } from './position'
import { Slot } from './slot'
import { cx, mergeRefs, safeId } from './utils'

interface DropdownContextValue {
  open: boolean
  close: (focusTrigger?: boolean) => void
  over: 'center' | 'below'
  triggerRef: RefObject<HTMLButtonElement | null>
  triggerId: string
  menuId: string
  triggerProps: {
    id: string
    'aria-haspopup': 'menu'
    'aria-expanded': boolean
    'aria-controls': string
    'data-state': 'open' | 'closed'
    onClick: (event: MouseEvent<HTMLElement>) => void
  }
}

const DropdownContext = createContext<DropdownContextValue | null>(null)

function useDropdown(component: string): DropdownContextValue {
  const ctx = useContext(DropdownContext)
  if (!ctx) throw new Error(`<${component}> must be used inside <GlassDropdownMenu>`)
  return ctx
}

export interface GlassDropdownMenuProps {
  /**
   * `center` — the menu unfolds out of the trigger and settles on top of it (default).
   * `below` — the button unfolds downward into a menu anchored under it.
   */
  over?: 'center' | 'below'
  children: ReactNode
}

/** A button that unfolds itself into a menu, then folds back when the menu closes. */
export function GlassDropdownMenu({ over = 'center', children }: GlassDropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const triggerId = safeId(useId())
  const menuId = `${triggerId}-menu`

  const close = useCallback((focusTrigger = true) => {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const triggerProps: DropdownContextValue['triggerProps'] = {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': menuId,
    'data-state': open ? 'open' : 'closed',
    onClick: (event) => {
      event.preventDefault()
      setOpen((value) => !value)
    },
  }

  return (
    <DropdownContext.Provider value={{ open, close, over, triggerRef, triggerId, menuId, triggerProps }}>{children}</DropdownContext.Provider>
  )
}

export interface GlassDropdownMenuTriggerProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  asChild?: boolean
  material?: GlassMaterial
  children: ReactNode
}

export function GlassDropdownMenuTrigger({ asChild = false, material = 'frosted', className, children, ...rest }: GlassDropdownMenuTriggerProps) {
  const ctx = useDropdown('GlassDropdownMenuTrigger')

  if (asChild) {
    return (
      <Slot {...rest} {...ctx.triggerProps} ref={ctx.triggerRef} className={cx('z-dt-trigger z-unfold-trigger', className)}>
        {children}
      </Slot>
    )
  }

  return (
    <GlassSurface
      as="button"
      type="button"
      material={material}
      tint={0.68}
      refraction={0.44}
      {...rest}
      {...ctx.triggerProps}
      ref={mergeRefs<HTMLElement>(ctx.triggerRef)}
      className={cx(
        'z-focusable z-dt-trigger z-unfold-trigger inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-6 text-[15px] font-medium select-none',
        'transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:scale-[1.035] active:scale-[0.97] motion-reduce:transition-none',
        className,
      )}
    >
      <span className="z-dt-label relative inline-flex items-center gap-1.5 transition-[opacity,scale] duration-200 [&_svg]:size-[18px]">{children}</span>
    </GlassSurface>
  )
}

export interface GlassDropdownMenuContentProps {
  className?: string
  children: ReactNode
}

export function GlassDropdownMenuContent({ className, children }: GlassDropdownMenuContentProps) {
  const ctx = useDropdown('GlassDropdownMenuContent')
  const { open, close, over, triggerRef, triggerId, menuId } = ctx
  const { visible, closing } = usePresence(open, 190)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const unfolded = useRef(false)
  const centered = over === 'center'
  const pos = useAnchoredPosition(open, triggerRef, panelRef, { align: 'start', side: 'auto', gap: 8, centerOnAnchor: centered })

  useDismiss(open, (reason) => close(reason === 'escape'), [triggerRef, panelRef])

  // Focus the first item once the panel has been placed.
  useEffect(() => {
    if (!open || !pos) return
    const panel = panelRef.current
    if (!panel) return
    const items = menuItems(panel)
    ;(items[0] ?? panel).focus({ preventScroll: true })
  }, [open, pos])

  // Unfold: map the panel back onto the trigger, then let it spring open.
  useEffect(() => {
    if (!open || !pos) {
      if (!open) unfolded.current = false
      return
    }
    if (unfolded.current) return
    unfolded.current = true
    const panel = panelRef.current
    const trigger = triggerRef.current
    if (!panel || !trigger) return
    // The panel might still be hidden until this very frame; read boxes now.
    const p = panel.getBoundingClientRect()
    const a = trigger.getBoundingClientRect()
    if (p.width === 0) return
    if (prefersReducedMotion() || typeof panel.animate !== 'function') return
    const from = foldTo(a, p)
    panel.animate(
      [
        { ...from, opacity: 0.35 },
        { transform: `translate(0px, ${centered ? '0px' : '6px'}) scale(1.025)`, opacity: 1, offset: 0.72 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' },
    )
  }, [open, pos, triggerRef, centered])

  // Fold back into the trigger on close.
  useEffect(() => {
    if (open || !closing) return
    const panel = panelRef.current
    if (!panel || prefersReducedMotion() || typeof panel.animate !== 'function') return
    const p = panel.getBoundingClientRect()
    const trigger = triggerRef.current
    if (p.width === 0) return
    const a = trigger?.getBoundingClientRect() ?? p
    panel.animate([{ transform: 'none', opacity: 1 }, { ...foldTo(a, p), opacity: 0 }], {
      duration: 190,
      easing: 'cubic-bezier(0.4, 0, 0.8, 0.4)',
      fill: 'forwards',
    })
  }, [open, closing, triggerRef])

  if (!visible || typeof document === 'undefined') return null

  const state = open ? 'open' : 'closed'
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    handleMenuArrows(event, event.currentTarget)
    if (event.key === 'Tab') close(false)
  }

  return createPortal(
    <div
      className="z-dropdown-root"
      data-state={state}
      style={{ position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, zIndex: 90, visibility: pos ? undefined : 'hidden' } as CSSProperties}
    >
      <GlassSurface
        ref={panelRef}
        id={menuId}
        role="menu"
        aria-orientation="vertical"
        aria-labelledby={triggerId}
        tabIndex={-1}
        data-z-panel=""
        data-state={state}
        material="frosted"
        tint={0.74}
        refraction={0.44}
        blur={18}
        className={cx('z-dropdown-panel min-w-[216px] max-w-[min(92vw,320px)] rounded-[24px] p-1.5 outline-none', className)}
        onKeyDown={onKeyDown}
      >
        {children}
      </GlassSurface>
    </div>,
    document.body,
  )
}

export interface GlassDropdownMenuItemProps extends MenuItemButtonProps {
  disabled?: boolean
}

export function GlassDropdownMenuItem({ disabled = false, onClick, ...rest }: GlassDropdownMenuItemProps) {
  const ctx = useDropdown('GlassDropdownMenuItem')
  return (
    <MenuItemButton
      {...rest}
      disabled={disabled}
      data-disabled={disabled || undefined}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) ctx.close(true)
      }}
    />
  )
}

export function GlassDropdownMenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cx('mx-2 my-1.5 h-px bg-black/[0.07] dark:bg-white/[0.09]', className)} />
}
