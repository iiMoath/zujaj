import './glass.css'
import type { ComponentPropsWithoutRef, ComponentPropsWithRef, ReactNode } from 'react'
import { GlassSurface, type GlassMaterial } from './glass-core'
import { cx } from './utils'

export interface GlassButtonGroupProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** `frosted` (default), `clear` or `tinted`. Ignored on an outer group that only spaces inner groups. */
  material?: GlassMaterial
  tint?: number
  refraction?: number | boolean
  children: ReactNode
}

/**
 * A toolbar of glass buttons. Items inside one group share a single body of glass
 * and swell together; a group nested directly in another only spaces the groups apart.
 */
export function GlassButtonGroup({ material, tint, refraction, className, children, ...rest }: GlassButtonGroupProps) {
  // A group that brings its own colour (`bg-neutral-900 text-white`) turns tinted by itself.
  const tone = material ?? (/(^|\s)bg-/.test(className ?? '') ? 'tinted' : 'frosted')
  return (
    <GlassSurface
      as="div"
      role="group"
      material={tone}
      tint={tint ?? (tone === 'frosted' ? 0.68 : tone === 'clear' ? 0 : undefined)}
      refraction={refraction ?? (tone === 'tinted' ? false : tone === 'clear' ? 0.55 : 0.42)}
      {...rest}
      className={cx('z-gg inline-flex items-center gap-0.5 rounded-full p-1', className)}
    >
      {children}
    </GlassSurface>
  )
}

export interface GlassButtonGroupItemProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /**
   * The word that unfolds beside the icon while the pointer or keyboard focus is on the
   * item. Force it open with the `--glass-open: 1` custom property, or closed with `0`.
   */
  reveal?: ReactNode
  children?: ReactNode
}

/** One action inside a GlassButtonGroup. The icon comes first; the word is optional. */
export function GlassButtonGroupItem({ reveal, className, children, type = 'button', ...rest }: GlassButtonGroupItemProps) {
  return (
    <button
      type={type}
      {...rest}
      className={cx(
        'z-gg-item z-focusable relative inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[15px] leading-none font-semibold whitespace-nowrap select-none',
        'transition-[scale,background-color] duration-200 ease-out active:scale-[0.94]',
        className,
      )}
    >
      <span className="z-gg-icon inline-flex shrink-0 items-center justify-center [&_svg]:size-[22px]">{children}</span>
      {reveal != null && (
        <span className="z-gg-word">
          <span className="z-gg-word-inner">{reveal}</span>
        </span>
      )}
    </button>
  )
}
