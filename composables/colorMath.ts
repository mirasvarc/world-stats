// Čistá barevná matematika (bez stavu/Vue) – snadno testovatelná.
// Plynulá divergentní škála oranžová → neutrální → modrá podle „dobrosti" g ∈ [0,1]
// (1 = nejlepší = modrá, 0 = nejhorší = oranžová). Modro-oranžová dvojice je čitelná
// i pro lidi s poruchou rozlišování červené a zelené (deuteranopie, protanopie).

export const SCALE_STOPS = [
  [194, 86, 12], // #c2560c tmavě oranžová (nejhorší)
  [240, 154, 76], // #f09a4c oranžová
  [226, 222, 214], // #e2ded6 neutrální střed
  [111, 168, 220], // #6fa8dc světle modrá
  [29, 94, 168], // #1d5ea8 modrá (nejlepší)
]

export function scaleColor(g: number): string {
  const segments = SCALE_STOPS.length - 1
  const t = Math.max(0, Math.min(1, g)) * segments
  const i = Math.min(segments - 1, Math.floor(t))
  const f = t - i
  const a = SCALE_STOPS[i]
  const b = SCALE_STOPS[i + 1]
  const r = Math.round(a[0] + (b[0] - a[0]) * f)
  const gg = Math.round(a[1] + (b[1] - a[1]) * f)
  const bl = Math.round(a[2] + (b[2] - a[2]) * f)
  return `rgb(${r}, ${gg}, ${bl})`
}

/** CSS lineární gradient odpovídající škále (pro legendu), zleva = nejlepší. */
export function scaleGradientCss(): string {
  const stops = [...SCALE_STOPS].reverse().map((c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`)
  return `linear-gradient(to right, ${stops.join(', ')})`
}
