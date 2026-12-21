import { describe, expect, it } from 'vitest'
import { defaultRim, lensSample } from '@/components/liquid-glass/glass-core'

describe('lensSample', () => {
  const W = 240
  const H = 60
  const R = 30
  const rim = 20
  const strength = 0.5

  it('leaves the middle of a wide box untouched', () => {
    expect(lensSample(W, H, R, rim, strength, W / 2, H / 2)).toEqual([0, 0])
  })

  it('bends inward at the rim: right edge samples left, left edge samples right', () => {
    const [rightX, rightY] = lensSample(W, H, R, rim, strength, W - 0.01, H / 2)
    const [leftX, leftY] = lensSample(W, H, R, rim, strength, 0.01, H / 2)
    expect(rightX).toBeLessThan(0)
    expect(leftX).toBeGreaterThan(0)
    expect(Math.abs(rightX)).toBeCloseTo(strength * rim, 0)
    expect(rightY).toBeCloseTo(0, 5)
    expect(leftY).toBeCloseTo(0, 5)
    // Symmetric about the centre.
    expect(rightX).toBeCloseTo(-leftX, 5)
  })

  it('bends top and bottom edges toward the middle too', () => {
    const [topX, topY] = lensSample(W, H, R, rim, strength, W / 2, 0.01)
    const [bottomX, bottomY] = lensSample(W, H, R, rim, strength, W / 2, H - 0.01)
    expect(topY).toBeGreaterThan(0)
    expect(bottomY).toBeLessThan(0)
    expect(topX).toBeCloseTo(0, 5)
    expect(bottomX).toBeCloseTo(0, 5)
  })

  it('points radially inward in the corners', () => {
    // 12px in from the left and 10px in from the top puts the point on the rounded corner, inside the rim band.
    const [dx, dy] = lensSample(W, H, R, rim, strength, 12, 20)
    // Top-left quadrant: inward means right and down.
    expect(dx).toBeGreaterThan(0)
    expect(dy).toBeGreaterThan(0)
    expect(Math.hypot(dx, dy)).toBeGreaterThan(0)
    // The corner bend splits between the two axes by the geometry of the corner.
    expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(strength * rim + 1e-6)
  })

  it('fades to nothing once past the rim band', () => {
    expect(lensSample(W, H, R, rim, strength, W - rim - 1, H / 2)).toEqual([0, 0])
    // Just inside the band is still flat, but a little further in the bend starts.
    const justInside = lensSample(W, H, R, rim, strength, W - rim + 1, H / 2)[0]
    const midBand = lensSample(W, H, R, rim, strength, W - rim / 2, H / 2)[0]
    expect(Math.abs(midBand)).toBeGreaterThan(Math.abs(justInside))
  })

  it('never pushes further than strength × rim, and is never zero-strength', () => {
    const max = strength * rim
    for (let x = 0; x <= W; x += 7) {
      for (let y = 0; y <= H; y += 5) {
        const [dx, dy] = lensSample(W, H, R, rim, strength, x, y)
        expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(max + 1e-6)
        const [zx, zy] = lensSample(W, H, R, rim, 0, x, y)
        expect(Math.hypot(zx, zy)).toBe(0)
      }
    }
  })

  it('handles square corners (radius 0) and fully round boxes', () => {
    // Sharp corner: near the left edge the bend points right; near the top edge it points down.
    const [leftX, leftY] = lensSample(80, 80, 0, 16, 0.5, 0.1, 5)
    expect(leftX).toBeGreaterThan(0)
    expect(Math.abs(leftY)).toBe(0)
    const [topX, topY] = lensSample(80, 80, 0, 16, 0.5, 5, 0.1)
    expect(Math.abs(topX)).toBe(0)
    expect(topY).toBeGreaterThan(0)
    // A circle of radius 30: the centre is the deepest point, still inside the rim band.
    const [cx, cy] = lensSample(60, 60, 30, 20, 0.5, 30, 30)
    expect([cx, cy]).toEqual([0, 0])
    const [ex] = lensSample(60, 60, 30, 20, 0.5, 59.9, 30)
    expect(ex).toBeLessThan(0)
  })
})

describe('defaultRim', () => {
  it('scales with the shorter side and clamps to 9–34px', () => {
    expect(defaultRim(40, 40)).toBe(20)
    expect(defaultRim(300, 10)).toBe(9)
    expect(defaultRim(400, 200)).toBe(34)
  })
})
