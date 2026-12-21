import './glass.css'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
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
import { useAnchoredPosition, useDismiss, usePresence, type Align, type Side } from './position'
import { Slot } from './slot'
import { cx, mergeRefs, safeId } from './utils'

/* -------------------------------------------------------------------------- */
/*  GlassMenu                                                                  */
/* -------------------------------------------------------------------------- */

interface MenuContextValue {
  open: boolean
  close: (focusTrigger?: boolean) => void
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

const MenuContext = createContext<MenuContextValue | null>(null)

function useMenuContext(component: string): MenuContextValue {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error(`<${component}> must be used inside <GlassMenu>`)
  return ctx
}

export interface GlassMenuProps {
  children: ReactNode
}

/**
 * A round glass button that pours its glass down into a menu. Holds items,
 * separators and nested submenus; closes on outside press, Escape, Tab or picking an item.
 */
export function GlassMenu({ children }: GlassMenuProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const triggerId = safeId(useId())
  const menuId = `${triggerId}-menu`

  const close = useCallback((focusTrigger = true) => {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const triggerProps: MenuContextValue['triggerProps'] = {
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
    <MenuContext.Provider value={{ open, close, triggerRef, triggerId, menuId, triggerProps }}>{children}</MenuContext.Provider>
  )
}

export interface GlassMenuTriggerProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** Merge the trigger props onto your own element instead of rendering the round glass button. */
  asChild?: boolean
  material?: GlassMaterial
  children: ReactNode
}

export function GlassMenuTrigger({ asChild = false, material = 'frosted', className, children, ...rest }: GlassMenuTriggerProps) {
  const ctx = useMenuContext('GlassMenuTrigger')

  if (asChild) {
    return (
      <Slot {...rest} {...ctx.triggerProps} ref={ctx.triggerRef} className={cx('z-dt-trigger', className)}>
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
      elevation="raised"
      {...rest}
      {...ctx.triggerProps}
      ref={mergeRefs<HTMLElement>(ctx.triggerRef)}
      className={cx(
        'z-focusable z-menu-trigger z-dt-trigger inline-flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-full px-4 text-[15px] font-medium select-none [&_svg]:size-[22px]',
        'transition-[scale] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:scale-[1.045] active:scale-[0.95] motion-reduce:transition-none',
        className,
      )}
    >
      {children}
    </GlassSurface>
  )
}

export interface GlassMenuContentProps {
  /** Which side of the trigger the menu lines up with. Defaults to `start`. */
  align?: Align
  /** Prefer opening below or above the trigger. Defaults to `auto`. */
  side?: Side | 'auto'
  gap?: number
  className?: string
  children: ReactNode
}

export function GlassMenuContent({ align = 'start', side = 'auto', gap = 8, className, children }: GlassMenuContentProps) {
  const ctx = useMenuContext('GlassMenuContent')
  const { open, close, triggerRef, triggerId, menuId } = ctx
  const { visible } = usePresence(open, 170)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const pos = useAnchoredPosition(open, triggerRef, panelRef, { align, side, gap })

  useDismiss(
    open,
    (reason) => {
      if (reason === 'escape') {
        // A submenu closes first; the next Escape closes the menu itself.
        const sub = panelRef.current?.querySelector('[data-z-sub-content][data-state="open"]')
        if (sub) {
          window.dispatchEvent(new Event('zujaj:submenu-escape'))
          return
        }
        close(true)
        return
      }
      close(false)
    },
    [triggerRef, panelRef],
  )

  // Move focus into the menu once it has been placed.
  useEffect(() => {
    if (!open || !pos) return
    const panel = panelRef.current
    if (!panel) return
    const items = menuItems(panel)
    const target = items.find((el) => el.hasAttribute('data-z-selected')) ?? items[0] ?? panel
    target.focus({ preventScroll: true })
  }, [open, pos])

  if (!visible || typeof document === 'undefined') return null

  const state = open ? 'open' : 'closed'
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const panel = event.currentTarget
    // Submenus run their own keyboard handling.
    if ((event.target as HTMLElement).closest('[data-z-panel]') !== panel) return
    handleMenuArrows(event, panel)
    if (event.key === 'Tab') close(false)
  }

  return createPortal(
    <div
      className="z-menu-root"
      data-state={state}
      data-side={pos?.side ?? 'bottom'}
      data-align={align}
      style={
        {
          position: 'fixed',
          top: pos?.top ?? 0,
          left: pos?.left ?? 0,
          zIndex: 90,
          visibility: pos ? undefined : 'hidden',
          '--z-origin-x': align === 'start' ? '0%' : align === 'end' ? '100%' : '50%',
          '--z-origin-y': pos?.side === 'top' ? '100%' : '0%',
          '--z-shift': pos?.side === 'top' ? '12px' : '-12px',
        } as CSSProperties
      }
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
        className={cx('z-menu-panel min-w-[236px] max-w-[min(92vw,340px)] rounded-[26px] p-1.5 outline-none', className)}
        onKeyDown={onKeyDown}
      >
        {children}
      </GlassSurface>
    </div>,
    document.body,
  )
}

export interface GlassMenuItemProps extends MenuItemButtonProps {
  /** Called before the menu closes. Call `event.preventDefault()` to keep it open. */
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void
  disabled?: boolean
}

export function GlassMenuItem({ onSelect, onClick, disabled = false, ...rest }: GlassMenuItemProps) {
  const ctx = useMenuContext('GlassMenuItem')
  return (
    <MenuItemButton
      {...rest}
      disabled={disabled}
      data-disabled={disabled || undefined}
      onClick={(event) => {
        onClick?.(event)
        onSelect?.(event)
        if (!event.defaultPrevented) ctx.close(true)
      }}
    />
  )
}

export function GlassMenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cx('mx-2 my-1.5 h-px bg-black/[0.07] dark:bg-white/[0.09]', className)} />
}

/* -------------------------------------------------------------------------- */
/*  Submenus                                                                   */
/* -------------------------------------------------------------------------- */

interface SubContextValue {
  open: boolean
  openSub: (focusFirst?: boolean) => void
  closeSub: (focusTrigger?: boolean) => void
  triggerRef: RefObject<HTMLButtonElement | null>
  contentRef: RefObject<HTMLDivElement | null>
}

const SubContext = createContext<SubContextValue | null>(null)

/** Wraps a submenu trigger and its content so they open on hover or with the keyboard. */
export function GlassMenuSub({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const timers = useRef<{ open?: number; close?: number }>({})

  const clearTimers = useCallback(() => {
    if (timers.current.open) window.clearTimeout(timers.current.open)
    if (timers.current.close) window.clearTimeout(timers.current.close)
    timers.current = {}
  }, [])

  useEffect(
    () => () => {
      clearTimers()
      openRef.current = false
    },
    [clearTimers],
  )

  const openSub = useCallback(
    (focusFirst = false) => {
      clearTimers()
      openRef.current = true
      setOpen(true)
      if (focusFirst) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            // The submenu may have been closed again before the frame arrives.
            if (!openRef.current) return
            const panel = contentRef.current
            menuItems(panel)[0]?.focus({ preventScroll: true })
          })
        })
      }
    },
    [clearTimers],
  )

  const closeSub = useCallback(
    (focusTrigger = false) => {
      clearTimers()
      openRef.current = false
      setOpen(false)
      if (focusTrigger) triggerRef.current?.focus({ preventScroll: true })
    },
    [clearTimers],
  )

  useEffect(() => {
    if (!open) return
    const onEscape = () => closeSub(true)
    window.addEventListener('zujaj:submenu-escape', onEscape)
    return () => window.removeEventListener('zujaj:submenu-escape', onEscape)
  }, [open, closeSub])

  return (
    <SubContext.Provider value={{ open, openSub, closeSub, triggerRef, contentRef }}>
      <div
        className="relative"
        onPointerEnter={(event) => {
          if (event.pointerType === 'touch') return
          if (timers.current.close) window.clearTimeout(timers.current.close)
          timers.current.open = window.setTimeout(() => openSub(), 90)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'touch') return
          if (timers.current.open) window.clearTimeout(timers.current.open)
          timers.current.close = window.setTimeout(() => closeSub(), 190)
        }}
      >
        {children}
      </div>
    </SubContext.Provider>
  )
}

export interface GlassMenuSubTriggerProps extends Omit<MenuItemButtonProps, 'trailing'> {}

export function GlassMenuSubTrigger({ icon, children, disabled = false, className, onClick, onKeyDown, ...rest }: GlassMenuSubTriggerProps) {
  const sub = useContext(SubContext)
  if (!sub) throw new Error('<GlassMenuSubTrigger> must be used inside <GlassMenuSub>')
  const { open, openSub, closeSub } = sub

  return (
    <MenuItemButton
      {...rest}
      ref={sub.triggerRef}
      icon={icon}
      disabled={disabled}
      data-disabled={disabled || undefined}
      data-state={open ? 'open' : 'closed'}
      aria-haspopup="menu"
      aria-expanded={open}
      className={cx('z-sub-trigger', className)}
      trailing={
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cx('size-4 transition-transform duration-200', open && 'rotate-90')}
        >
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      }
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (open) closeSub(false)
        else openSub(true)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === 'ArrowRight' || (event.key === 'ArrowDown' && open)) {
          event.preventDefault()
          event.stopPropagation()
          openSub(true)
        } else if (event.key === 'ArrowLeft' && open) {
          event.preventDefault()
          event.stopPropagation()
          closeSub(true)
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (open) closeSub(true)
          else openSub(true)
        }
      }}
    >
      {children}
    </MenuItemButton>
  )
}

export function GlassMenuSubContent({ className, children }: { className?: string; children: ReactNode }) {
  const sub = useContext(SubContext)
  if (!sub) throw new Error('<GlassMenuSubContent> must be used inside <GlassMenuSub>')
  const { open, closeSub, contentRef } = sub
  const { visible } = usePresence(open, 140)
  const [flip, setFlip] = useState(false)

  useLayoutEffect(() => {
    if (!open || !contentRef.current) return
    const rect = contentRef.current.getBoundingClientRect()
    setFlip(rect.right > window.innerWidth - 8)
  }, [open, contentRef])

  if (!visible) return null

  const state = open ? 'open' : 'closed'
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const panel = event.currentTarget
    if ((event.target as HTMLElement).closest('[data-z-panel]') !== panel) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      event.stopPropagation()
      closeSub(true)
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeSub(true)
      return
    }
    if (event.key === 'Tab') return
    handleMenuArrows(event, panel)
  }

  return (
    <div
      className="z-sub-root absolute z-10"
      style={flip ? { right: 'calc(100% + 10px)', top: -6 } : { left: 'calc(100% + 10px)', top: -6 }}
      data-state={state}
      data-flip={flip || undefined}
    >
      <span
        aria-hidden="true"
        className="z-sub-bridge absolute top-0 -bottom-2 w-4"
        style={flip ? { right: '-12px' } : { left: '-12px' }}
      />
      <GlassSurface
        ref={contentRef}
        role="menu"
        aria-orientation="vertical"
        tabIndex={-1}
        data-z-panel=""
        data-z-sub-content=""
        data-state={state}
        material="frosted"
        tint={0.76}
        refraction={0.42}
        blur={16}
        className={cx('z-sub-panel min-w-[188px] rounded-[22px] p-1.5 outline-none', className)}
        onKeyDown={onKeyDown}
      >
        {children}
      </GlassSurface>
    </div>
  )
}
