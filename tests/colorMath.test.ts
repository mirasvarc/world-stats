import { describe, it, expect } from 'vitest'
import { scaleColor, scaleGradientCss } from '../composables/colorMath'

describe('scaleColor', () => {
  it('0 = oranžová (nejhorší)', () => {
    expect(scaleColor(0)).toBe('rgb(194, 86, 12)')
  })
  it('1 = modrá (nejlepší)', () => {
    expect(scaleColor(1)).toBe('rgb(29, 94, 168)')
  })
  it('0.5 = neutrální střed', () => {
    expect(scaleColor(0.5)).toBe('rgb(226, 222, 214)')
  })
  it('ořezává mimo rozsah [0,1]', () => {
    expect(scaleColor(-5)).toBe(scaleColor(0))
    expect(scaleColor(5)).toBe(scaleColor(1))
  })
  it('interpoluje mezi zastávkami', () => {
    // 0.125 je půl cesty mezi tmavě oranžovou a oranžovou
    expect(scaleColor(0.125)).toBe('rgb(217, 120, 44)')
  })
})

describe('scaleGradientCss', () => {
  it('začíná nejlepší (modrou) a končí nejhorší (oranžovou)', () => {
    const css = scaleGradientCss()
    expect(css.startsWith('linear-gradient(to right, rgb(29, 94, 168)')).toBe(true)
    expect(css.endsWith('rgb(194, 86, 12))')).toBe(true)
  })
})
