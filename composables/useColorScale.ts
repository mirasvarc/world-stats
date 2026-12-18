// Barevná logika mapy: obarvení země podle porovnání s referenční zemí
// ve zvoleném roce. Sdílená mezi mapou (Leaflet) a tečkami v žebříčku.

import { useWorldStats } from './useWorldStats'
import { useRanking } from './useRanking'
import { isEuropean } from './useContinents'
import { scaleColor } from './colorMath'

export interface LeafletStyle {
  fillColor: string
  fillOpacity: number
  color: string
  weight: number
}

// Modrá = lepší, oranžová = horší (barvoslepě bezpečná dvojice).
// Vybraná země je neutrální (tmavá / ve tmavém režimu světlá), aby se nepletla se škálou.
export const COLORS = {
  better: '#1d5ea8',
  worse: '#c2560c',
  neutral: '#9ca3af',
}

const THEME = {
  light: { stroke: '#ffffff', noData: '#d1d5db', selected: '#111827', selectedStroke: '#111827', hover: '#111827' },
  dark: { stroke: '#1f2430', noData: '#3a404c', selected: '#f9fafb', selectedStroke: '#f9fafb', hover: '#f9fafb' },
}

/** Barvy závislé na tématu (obrys zemí, bez dat, vybraná země, hover). */
export function themeColors(dark: boolean) {
  return dark ? THEME.dark : THEME.light
}

export function useColorScale() {
  const s = useWorldStats()
  const { ranking } = useRanking()

  // Mapa iso3 → barva podle pořadí v aktuálním roce (#1 = modrá … poslední = oranžová).
  // Pořadí už respektuje `higherIsBetter`, takže „dobrost" plyne přímo z ranku.
  const valueColors = computed(() => {
    const rows = ranking.value
    const n = rows.length
    const m = new Map<string, string>()
    for (const r of rows) {
      const good = n <= 1 ? 1 : (n - r.rank) / (n - 1)
      m.set(r.iso3, scaleColor(good))
    }
    return m
  })

  function styleFor(iso3: string): LeafletStyle {
    const C = themeColors(s.darkMode.value)
    // V režimu Evropa jsou mimoevropské země ztlumené (mimo zájem).
    if (s.region.value === 'europe' && !isEuropean(iso3)) {
      return { fillColor: C.noData, fillOpacity: 0.25, color: C.stroke, weight: 0.5 }
    }

    const eff = s.effectiveValue(iso3)

    if (eff == null) {
      return { fillColor: C.noData, fillOpacity: 0.75, color: C.stroke, weight: 0.8 }
    }
    if (!s.referenceValue.value) {
      // Bez reference: obarvit podle absolutní hodnoty (choropleth).
      return {
        fillColor: valueColors.value.get(iso3) ?? COLORS.neutral,
        fillOpacity: 0.88,
        color: C.stroke,
        weight: 0.8,
      }
    }
    if (iso3 === s.selectedIso3.value) {
      return { fillColor: C.selected, fillOpacity: 0.95, color: C.selectedStroke, weight: 1.5 }
    }

    const threshold = s.referenceValue.value.value
    const diff = eff.value - threshold
    const better = s.currentIndicator.value.higherIsBetter ? diff > 0 : diff < 0
    const rel = Math.min(Math.abs(diff) / (Math.abs(threshold) || 1), 1)
    const fillOpacity = 0.3 + 0.62 * rel

    return {
      fillColor: better ? COLORS.better : COLORS.worse,
      fillOpacity,
      color: C.stroke,
      weight: 0.8,
    }
  }

  /** jen výplňová barva (pro tečku v žebříčku) */
  function colorFor(iso3: string): string {
    return styleFor(iso3).fillColor
  }

  return { styleFor, colorFor }
}
