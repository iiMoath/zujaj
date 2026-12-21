import './glass.css'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from './utils'

export interface GlassBadgeProps extends ComponentPropsWithoutRef<'span'> {
  children?: ReactNode
}

/**
 * A small coloured pill with a gloss on top. Give it a colour with a `bg-*` class;
 * it works on its own or pinned to the corner of a card, like a notification badge.
 */
export function GlassBadge({ className, children, ...rest }: GlassBadgeProps) {
  return (
    <span
      {...rest}
      className={cx(
        'z-badge relative isolate inline-flex h-6 items-center justify-center rounded-full px-2.5 text-[12px] leading-none font-semibold tracking-[0.01em] whitespace-nowrap text-white select-none',
        className,
      )}
    >
      <span aria-hidden="true" className="z-badge-tint pointer-events-none absolute inset-0 rounded-full" />
      <span aria-hidden="true" className="z-badge-shine pointer-events-none absolute inset-0 rounded-full" />
      <span className="relative z-10">{children}</span>
    </span>
  )
}
