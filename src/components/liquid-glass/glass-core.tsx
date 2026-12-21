import './glass.css'
import {
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type Ref,
} from 'react'
import { clamp, cx, mergeRefs, safeId } from './utils'

/* -------------------------------------------------------------------------- */
/*  The lens: a displacement map computed from the shape of the element.       */
/* -------------------------------------------------------------------------- */

/**
 * Displacement (in CSS px) that the lens applies at a point inside a rounded rectangle.
 * Positive dx samples further right, positive dy samples further down — that is, the
 * image appears to move the opposite way. Magnitude falls from `strength * rim` at the
 * rim to zero at `rim` px inward.
 */
export function lensSample(
  width: number,
  height: number,
  radius: number,
  rim: number,
  strength: number,
  x: number,
  y: number,
): [dx: number, dy: number] {
  const halfW = width / 2
  const halfH = height / 2
  const r = clamp(radius, 0, Math.min(halfW, halfH))
  const px = x - halfW
  const py = y - halfH
  const qx = Math.abs(px) - (halfW - r)
  const qy = Math.abs(py) - (halfH - r)

  // Signed distance to the rounded rectangle (negative inside) and its outward gradient.
  let sdf: number
  let gx: number
  let gy: number
  if (qx > 0 && qy > 0) {
    const len = Math.hypot(qx, qy)
    gx = (qx / len) * Math.sign(px)
    gy = (qy / len) * Math.sign(py)
    sdf = len - r
  } else if (qx > qy) {
    gx = Math.sign(px)
    gy = 0
    sdf = qx - r
  } else {
    gx = 0
    gy = Math.sign(py)
    sdf = qy - r
  }

  const edge = -sdf
  if (edge >= rim) return [0, 0]

  const t = clamp(edge / rim, 0, 1)
  const falloff = 1 - t * t * (3 - 2 * t) // 1 at the rim, 0 at `rim` px in, flat at both ends
  const push = -strength * rim * falloff // inward, opposite the outward gradient
  return [gx * push, gy * push]
}

export interface LensMap {
  href: string
  scale: number
  width: number
  height: number
}

const lensCache = new Map<string, LensMap>()

/** Default rim thickness for a box of this size. */
export function defaultRim(width: number, height: number): number {
  const min = Math.min(width, height)
  return clamp(0.5 * min, 9, 34)
}

/**
 * Rasterise the displacement map for an element of `width × height` with corner radius
 * `radius`. Red encodes horizontal shift, green vertical shift, both around 128 (no shift).
 */
export function buildLensMap(
  width: number,
  height: number,
  radius: number,
  strength = 0.55,
  rimOverride?: number,
): LensMap | null {
  if (typeof document === 'undefined') return null
  const w = Math.max(4, Math.round(width))
  const h = Math.max(4, Math.round(height))
  const s = clamp(strength, 0, 0.62)
  const rim = clamp(rimOverride ?? defaultRim(w, h), 3, Math.min(w, h) / 2)
  const key = `${w}x${h}:${Math.round(radius * 10)}:${Math.round(s * 100)}:${Math.round(rim)}`
  const cached = lensCache.get(key)
  if (cached) return cached

  const maxDisp = s * rim
  if (maxDisp < 0.25) return null

  const cw = clamp(Math.round(w * 0.75), 24, 180)
  const ch = clamp(Math.round((cw * h) / w), 8, 180)
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const image = ctx.createImageData(cw, ch)
  const data = image.data
  const stepX = w / cw
  const stepY = h / ch
  for (let row = 0; row < ch; row++) {
    const y = (row + 0.5) * stepY
    for (let col = 0; col < cw; col++) {
      const x = (col + 0.5) * stepX
      const [dx, dy] = lensSample(w, h, radius, rim, s, x, y)
      const i = (row * cw + col) * 4
      data[i] = Math.round((0.5 + dx / (2 * maxDisp)) * 255)
      data[i + 1] = Math.round((0.5 + dy / (2 * maxDisp)) * 255)
      data[i + 2] = 128
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)

  const map: LensMap = {
    href: canvas.toDataURL('image/png'),
    scale: 2 * maxDisp,
    width: w,
    height: h,
  }
  if (lensCache.size > 240) lensCache.clear()
  lensCache.set(key, map)
  return map
}

/* -------------------------------------------------------------------------- */
/*  Measuring the element                                                      */
/* -------------------------------------------------------------------------- */

interface Box {
  w: number
  h: number
  r: number
}

function measureBox(el: HTMLElement): Box | null {
  const rect = el.getBoundingClientRect()
  const w = Math.round(rect.width)
  const h = Math.round(rect.height)
  if (w < 4 || h < 4) return null
  const cs = getComputedStyle(el)
  const rawRadius = parseFloat(cs.borderTopLeftRadius) || 0
  return { w, h, r: clamp(rawRadius, 0, Math.min(w, h) / 2) }
}

function useLensMap(
  node: HTMLElement | null,
  enabled: boolean,
  strength: number,
  rimOverride?: number,
): LensMap | null {
  const [box, setBox] = useState<Box | null>(null)

  useLayoutEffect(() => {
    if (!node || !enabled) return
    let alive = true
    const measure = () => {
      if (!alive) return
      const next = measureBox(node)
      setBox((prev) => {
        if (!next) return prev
        if (prev && prev.w === next.w && prev.h === next.h && Math.abs(prev.r - next.r) < 0.5) return prev
        return next
      })
    }
    measure()
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure)
      ro.observe(node)
      // The radius can change with a class (rounded-full → rounded-2xl) without a resize.
      const mo = new MutationObserver(measure)
      mo.observe(node, { attributes: true, attributeFilter: ['class', 'style'] })
      return () => {
        alive = false
        ro.disconnect()
        mo.disconnect()
      }
    }
    return () => {
      alive = false
    }
  }, [node, enabled])

  return useMemo(() => {
    if (!enabled || !box) return null
    return buildLensMap(box.w, box.h, box.r, strength, rimOverride)
  }, [enabled, box, strength, rimOverride])
}

/* -------------------------------------------------------------------------- */
/*  GlassSurface                                                               */
/* -------------------------------------------------------------------------- */

export type GlassMaterial = 'clear' | 'frosted' | 'tinted'

export type GlassSurfaceProps<T extends ElementType = 'div'> = Omit<
  ComponentPropsWithRef<T>,
  'as' | 'children' | 'style' | 'className'
> & {
  /** Element to render. Defaults to `div`. */
  as?: T
  /**
   * `frosted` — milky glass that blurs its backdrop (the default).
   * `clear` — transparent glass that mostly bends its backdrop.
   * `tinted` — coloured by the `bg-*` class you pass; gloss is added on top.
   */
  material?: GlassMaterial
  /** 0–1. How much milky white the glass holds. Clear glass defaults to 0, frosted to 0.66. */
  tint?: number
  /** Refraction strength, 0–0.62. `false` turns bending off. Defaults to 0.55 (clear) or 0.42 (frosted). */
  refraction?: number | boolean
  /** Rim thickness of the lens in px. Computed from the box when omitted. */
  rim?: number
  /** Backdrop blur in px. Chosen by material when omitted. */
  blur?: number
  /** Specular gloss, 0–1. */
  gloss?: number
  /** Drop shadow depth. `raised` (default), `flat` for small controls, `none` to draw your own. */
  elevation?: 'raised' | 'flat' | 'none'
  className?: string
  children?: ReactNode
  style?: CSSProperties
}

export function GlassSurface<T extends ElementType = 'div'>({
  as,
  material = 'frosted',
  tint,
  refraction,
  rim,
  blur,
  gloss,
  elevation = 'raised',
  className,
  children,
  style,
  ref,
  ...rest
}: GlassSurfaceProps<T>) {
  const Comp = (as ?? 'div') as ElementType
  const [node, setNode] = useState<HTMLElement | null>(null)
  const filterId = safeId(useId())
  const strength = refraction === false ? 0 : typeof refraction === 'number' ? refraction : material === 'clear' ? 0.55 : 0.42
  const wantsLens = material !== 'tinted' && strength > 0
  const lens = useLensMap(node, wantsLens, strength, rim)

  const effectiveTint = tint ?? (material === 'frosted' ? 0.66 : material === 'clear' ? 0 : undefined)
  const vars: Record<string, string | number> = { ...(style as Record<string, string | number>) }
  if (effectiveTint !== undefined) vars['--z-tint'] = effectiveTint
  if (blur !== undefined) vars['--z-blur'] = `${blur}px`
  if (gloss !== undefined) vars['--z-gloss'] = gloss

  const backdrop = `blur(var(--z-blur)) saturate(var(--z-sat)) brightness(var(--z-bright))`

  return (
    <Comp
      {...(rest as Record<string, unknown>)}
      ref={mergeRefs<HTMLElement>(setNode, ref as Ref<HTMLElement> | undefined)}
      className={cx('z-surface', className)}
      data-material={material}
      data-elevation={elevation}
      style={vars as CSSProperties}
    >
      <span aria-hidden="true" className="z-layer z-blur" style={{ backdropFilter: backdrop, WebkitBackdropFilter: backdrop }} />
      {lens && (
        <>
          <span
            aria-hidden="true"
            className="z-layer z-refract"
            style={{ backdropFilter: `url(#${filterId})`, WebkitBackdropFilter: `url(#${filterId})` }}
          />
          <svg aria-hidden="true" focusable="false" className="z-defs">
            <defs>
              <filter
                id={filterId}
                filterUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={lens.width}
                height={lens.height}
                colorInterpolationFilters="sRGB"
              >
                <feImage
                  href={lens.href}
                  x="0"
                  y="0"
                  width={lens.width}
                  height={lens.height}
                  preserveAspectRatio="none"
                  result="lens"
                />
                <feDisplacementMap in="SourceGraphic" in2="lens" scale={lens.scale} xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
          </svg>
        </>
      )}
      <span aria-hidden="true" className="z-layer z-veil" />
      <span aria-hidden="true" className="z-layer z-sheen" />
      <span aria-hidden="true" className="z-layer z-rim" />
      {children}
    </Comp>
  )
}
