import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react'
import { cx } from './utils'

export interface MenuItemButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  destructive?: boolean
  icon?: ReactNode
  shortcut?: ReactNode
  trailing?: ReactNode
  children: ReactNode
}

/** The row used by both the menu and the dropdown menu. */
export function MenuItemButton({ destructive = false, icon, shortcut, trailing, className, children, ...rest }: MenuItemButtonProps) {
  return (
    <button
      type="button"
      role="menuitem"
      data-z-menuitem=""
      tabIndex={-1}
      {...rest}
      className={cx(
        'z-menuitem relative flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-[18px] px-3 text-left text-[14.5px] font-medium outline-none select-none',
        'transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40',
        destructive
          ? 'text-red-600 hover:bg-red-500/10 focus:bg-red-500/10 dark:text-red-400'
          : 'text-neutral-800 hover:bg-black/[0.06] focus:bg-black/[0.06] dark:text-neutral-100 dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.09]',
        className,
      )}
    >
      {icon != null && (
        <span className="z-menuitem-icon inline-flex size-[18px] shrink-0 items-center justify-center opacity-85 [&_svg]:size-[18px]">{icon}</span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut != null && <span className="ml-2 shrink-0 text-[12px] font-normal tracking-wide text-neutral-400 dark:text-neutral-500">{shortcut}</span>}
      {trailing != null && <span className="ml-1 inline-flex shrink-0 items-center opacity-70 [&_svg]:size-[16px]">{trailing}</span>}
    </button>
  )
}

/** Focusable, enabled items of one panel (submenu items belong to their own panel). */
export function menuItems(panel: HTMLElement | null): HTMLElement[] {
  if (!panel) return []
  return Array.from(panel.querySelectorAll<HTMLElement>('[data-z-menuitem]')).filter(
    (el) => !el.hasAttribute('data-disabled') && el.closest('[data-z-panel]') === panel,
  )
}

/** Arrow-key / Home / End handling shared by menu panels. Returns true when it handled the key. */
export function handleMenuArrows(event: KeyboardEvent<HTMLElement>, panel: HTMLElement): boolean {
  const active = document.activeElement as HTMLElement | null
  const items = menuItems(panel)
  if (items.length === 0) return false
  const index = active ? items.indexOf(active) : -1
  const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus({ preventScroll: true })
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      focusAt(index + 1)
      return true
    case 'ArrowUp':
      event.preventDefault()
      focusAt(index <= 0 ? items.length - 1 : index - 1)
      return true
    case 'Home':
      event.preventDefault()
      focusAt(0)
      return true
    case 'End':
      event.preventDefault()
      focusAt(items.length - 1)
      return true
    default:
      return false
  }
}
