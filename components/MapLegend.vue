<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'
import { useRanking } from '~/composables/useRanking'
import { formatValue } from '~/composables/useFormat'
import { scaleGradientCss } from '~/composables/colorMath'

// float = plovoucí karta na mapě (desktop), inline = uvnitř panelu (mobil)
withDefaults(defineProps<{ variant?: 'float' | 'inline' }>(), { variant: 'float' })

const { currentIndicator, displayIndicator, referenceMode, referenceValue, selectedCountry } = useWorldStats()
const { ranking } = useRanking()
const { t } = useI18n()

const gradient = scaleGradientCss()

// je aktivní reference (země nebo medián)? → divergentní škála vůči ní
const hasReference = computed(() => referenceValue.value != null)

const refName = computed(() =>
  referenceMode.value === 'median' ? t('legend.median') : selectedCountry.value?.name ?? t('legend.selected')
)

// číselná škála pro choropleth (bez reference): nejlepší / medián / nejhorší
const valueScale = computed(() => {
  const rows = ranking.value
  if (rows.length < 2) return null
  const f = (v: number) => formatValue(v, displayIndicator.value)
  return {
    best: f(rows[0].value),
    median: f(rows[Math.floor(rows.length / 2)].value),
    worst: f(rows[rows.length - 1].value),
  }
})

const hi = computed(() => (currentIndicator.value.higherIsBetter ? t('legend.higher') : t('legend.lower')))
const lo = computed(() => (currentIndicator.value.higherIsBetter ? t('legend.lower') : t('legend.higher')))
</script>

<template>
  <div class="legend" :class="variant">
    <div class="legend-title">
      {{ hasReference ? t('legend.titleCompare', { ref: refName }) : t('legend.titleValue') }}
    </div>

    <div class="bar" :style="{ background: gradient }">
      <span v-if="hasReference" class="bar-mid" />
    </div>

    <div v-if="hasReference" class="ticks">
      <span class="c-good">{{ t('legend.better') }} ({{ hi }})</span>
      <span class="c-bad">{{ t('legend.worse') }} ({{ lo }})</span>
    </div>
    <template v-else>
      <div v-if="valueScale" class="ticks num">
        <span>{{ valueScale.best }}</span>
        <span class="mid">{{ valueScale.median }}</span>
        <span>{{ valueScale.worst }}</span>
      </div>
      <div class="ticks sub">
        <span class="c-good">{{ t('legend.best') }}</span>
        <span>{{ t('legend.median') }}</span>
        <span class="c-bad">{{ t('legend.worst') }}</span>
      </div>
    </template>

    <div class="keys">
      <span v-if="hasReference && referenceMode !== 'median'" class="key"><span class="sw sel" /> {{ t('legend.selectedCountry') }}</span>
      <span class="key"><span class="sw nod" /> {{ t('legend.noData') }}</span>
    </div>
  </div>
</template>

<style scoped>
.legend { display: grid; gap: 0.4rem; font-size: 0.74rem; color: var(--text-3); }
.legend.float {
  position: absolute;
  left: 0.75rem;
  bottom: calc(1.75rem + 74px);
  width: 270px;
  padding: 0.75rem 0.85rem 0.7rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-panel);
  z-index: 1000;
}
.legend.inline {
  padding-top: 0.85rem;
  border-top: 1px solid var(--border);
}
.legend-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bar { position: relative; height: 10px; border-radius: 999px; }
.bar-mid {
  position: absolute;
  left: 50%;
  top: -3px;
  bottom: -3px;
  width: 3px;
  border-radius: 2px;
  transform: translateX(-50%);
  background: var(--selected-fill);
  box-shadow: 0 0 0 1.5px var(--surface);
}
.ticks { display: flex; justify-content: space-between; gap: 0.5rem; white-space: nowrap; }
.ticks .mid { color: var(--text-2); }
.ticks.num { color: var(--text-2); font-weight: 500; }
.ticks.sub { margin-top: -0.25rem; font-size: 0.68rem; }
.c-good { color: var(--good); font-weight: 600; }
.c-bad { color: var(--bad); font-weight: 600; }
.keys { display: flex; gap: 0.9rem; margin-top: 0.1rem; }
.key { display: inline-flex; align-items: center; gap: 0.35rem; }
.sw { width: 11px; height: 11px; border-radius: 3px; display: inline-block; }
.sw.sel { background: var(--selected-fill); }
.sw.nod { background: var(--nodata-fill); }

@media (max-width: 760px) {
  .legend.float { display: none; }
}
</style>
