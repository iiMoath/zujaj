import type { Ref, RefCallback } from 'react'

/** Join class names, dropping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** Merge several refs into one callback ref. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === 'function') ref(value)
      else (ref as { current: T | null }).current = value
    }
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Turn a React id (`:r0:`, `«r0»`, …) into something safe for `url(#…)` and SVG. */
export function safeId(id: string): string {
  return `z${id.replace(/[^a-zA-Z0-9_-]/g, '')}`
}
