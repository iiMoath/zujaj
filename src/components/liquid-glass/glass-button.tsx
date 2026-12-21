import './glass.css'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { GlassSurface, type GlassMaterial } from './glass-core'
import { cx } from './utils'

export type GlassSize = 'sm' | 'md' | 'lg' | 'xl'

export interface GlassButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Height and type scale. `sm` 36px · `md` 44px · `lg` 52px · `xl` 64px. */
  size?: GlassSize
  /** `clear` (default), `frosted` or `tinted` (colour comes from a `bg-*` class). */
  material?: GlassMaterial
  /** 0–1. How much milky white the glass holds. Clear glass defaults to 0.4. */
  tint?: number
  /** Refraction strength, 0–0.62. `false` turns bending off. */
  refraction?: number | boolean
  /** Icon placed before or after the label. */
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
  children?: ReactNode
}

const SIZES: Record<GlassSize, { root: string; icon: string }> = {
  sm: { root: 'h-9 gap-1.5 px-4 text-[14px]', icon: '[&_svg]:size-4' },
  md: { root: 'h-11 gap-2 px-5 text-[15px]', icon: '[&_svg]:size-[18px]' },
  lg: { root: 'h-[52px] gap-2 px-7 text-[16px]', icon: '[&_svg]:size-5' },
  xl: { root: 'h-16 gap-2.5 px-9 text-[19px] tracking-[-0.015em]', icon: '[&_svg]:size-[22px]' },
}

/**
 * A clear or tinted button that swells under the pointer and presses in when clicked.
 * Its glass bends whatever sits behind it.
 */
export function GlassButton({
  size = 'md',
  material = 'clear',
  tint,
  refraction,
  icon,
  iconPosition = 'start',
  className,
  children,
  type = 'button',
  ...rest
}: GlassButtonProps) {
  const s = SIZES[size]
  return (
    <GlassSurface
      as="button"
      type={type}
      material={material}
      tint={tint}
      refraction={refraction}
      {...rest}
      className={cx(
        'z-focusable inline-flex cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap select-none',
        'transition-[scale,translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] will-change-transform',
        'hover:scale-[1.035] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50',
        'motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100',
        s.root,
        className,
      )}
    >
      {icon && iconPosition === 'start' && <span className={cx('inline-flex shrink-0 items-center', s.icon)}>{icon}</span>}
      {children}
      {icon && iconPosition === 'end' && <span className={cx('inline-flex shrink-0 items-center', s.icon)}>{icon}</span>}
    </GlassSurface>
  )
}
