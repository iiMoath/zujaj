import './glass.css'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { GlassSurface, type GlassMaterial } from './glass-core'
import { cx } from './utils'

export interface GlassCardProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /**
   * Marks the card as sitting over moving content. Backdrop filters already repaint
   * every frame, so this only documents intent and switches to a slightly crisper lens.
   */
  live?: boolean
  material?: GlassMaterial
  tint?: number
  refraction?: number | boolean
  children?: ReactNode
}

/** A pane of frosted glass. Rounded 28px by default; override with a `rounded-*` class. */
export function GlassCard({ live = false, material = 'frosted', tint, refraction, className, children, ...rest }: GlassCardProps) {
  return (
    <GlassSurface
      material={material}
      tint={tint}
      refraction={refraction ?? (live ? 0.46 : 0.4)}
      data-live={live || undefined}
      {...rest}
      className={cx('rounded-[28px]', className)}
    >
      {children}
    </GlassSurface>
  )
}
