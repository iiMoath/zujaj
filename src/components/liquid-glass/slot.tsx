import { cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import { cx, mergeRefs } from './utils'

type AnyProps = Record<string, any>

/**
 * A minimal `asChild`: merges the given props (handlers, className, style, ref,
 * aria attributes) onto the single child element instead of rendering a wrapper.
 */
export function Slot({ children, ...slotProps }: { children?: ReactNode } & AnyProps) {
  if (!isValidElement(children)) return null
  const child = children as ReactElement<AnyProps>
  const childProps = (child.props ?? {}) as AnyProps
  const merged: AnyProps = { ...slotProps, ...childProps }

  for (const key of Object.keys(slotProps)) {
    const a = slotProps[key]
    const b = childProps[key]
    if (typeof a === 'function' && typeof b === 'function' && /^on[A-Z]/.test(key)) {
      merged[key] = (...args: unknown[]) => {
        b(...args)
        a(...args)
      }
    }
  }
  merged.className = cx(slotProps.className, childProps.className)
  if (slotProps.style || childProps.style) merged.style = { ...slotProps.style, ...childProps.style } as CSSProperties
  if (slotProps.ref || childProps.ref) merged.ref = mergeRefs<unknown>(slotProps.ref, childProps.ref)
  return cloneElement(child, merged)
}
