<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'

const { isStatic, minYear, maxYear, selectedYear, playing, togglePlay, stopPlay } =
  useWorldStats()
const { t } = useI18n()

// ruční tažení posuvníku zastaví přehrávání
function onManual() {
  if (playing.value) stopPlay()
}

function step(d: number) {
  stopPlay()
  selectedYear.value = Math.min(maxYear.value, Math.max(minYear.value, selectedYear.value + d))
}

// popisky osy: krajní roky + celé pětiletky mezi nimi
const ticks = computed(() => {
  const min = minYear.value
  const max = maxYear.value
  const span = max - min
  if (span <= 0) return []
  const stepYears = span > 20 ? 5 : span > 8 ? 2 : 1
  const out: { year: number; pct: number; edge: boolean }[] = []
  for (let y = min; y <= max; y++) {
    if (y === min || y === max || (y % stepYears === 0 && y - min >= stepYears / 2 && max - y >= stepYears / 2)) {
      out.push({ year: y, pct: ((y - min) / span) * 100, edge: y === min || y === max })
    }
  }
  return out
})

const progress = computed(() => {
  const span = maxYear.value - minYear.value
  return span > 0 ? ((selectedYear.value - minYear.value) / span) * 100 : 0
})
</script>

<template>
  <div v-if="!isStatic" class="yearbar">
    <div class="year-now num" aria-live="polite">{{ selectedYear }}</div>
    <div class="year-btns">
      <button class="ui-icon-btn" :aria-label="t('year.prev')" :title="t('year.prev')" :disabled="selectedYear <= minYear" @click="step(-1)">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button
        class="play-btn"
        :title="playing ? t('year.pause') : t('year.play')"
        :aria-label="playing ? t('year.pause') : t('year.play')"
        @click="togglePlay"
      >
        <svg v-if="playing" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path fill="currentColor" d="M8 5v14l11-7z" />
        </svg>
      </button>
      <button class="ui-icon-btn" :aria-label="t('year.next')" :title="t('year.next')" :disabled="selectedYear >= maxYear" @click="step(1)">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6" /></svg>
      </button>
    </div>
    <div class="track-wrap">
      <input
        v-model.number="selectedYear"
        type="range"
        :min="minYear"
        :max="maxYear"
        step="1"
        :aria-label="t('year.label')"
        :style="{ '--p': progress + '%' }"
        @input="onManual"
      />
      <div class="ticks" aria-hidden="true">
        <span v-for="tk in ticks" :key="tk.year" class="num" :class="{ edge: tk.edge }" :style="{ left: tk.pct + '%' }">{{ tk.year }}</span>
      </div>
    </div>
  </div>
  <div v-else class="yearbar static-note">
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 8v5M12 16.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
    </svg>
    {{ t('year.staticNote') }}
  </div>
</template>

<style scoped>
.yearbar {
  position: absolute;
  left: 0.75rem;
  right: calc(var(--panel-w) + 1.5rem);
  bottom: 1.75rem;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  max-width: 820px;
  padding: 0.55rem 1.1rem 0.55rem 0.9rem;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-panel);
  z-index: 1000;
}
.year-now {
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  min-width: 3.4rem;
}
.year-btns { display: flex; align-items: center; gap: 0.15rem; }
.year-btns .ui-icon-btn { width: 30px; height: 30px; }
.play-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: var(--accent);
  color: var(--on-accent);
  cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}
.play-btn:hover { background: var(--accent-strong); }
.play-btn:active { transform: scale(0.94); }
.play-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }

.track-wrap { flex: 1; min-width: 0; position: relative; padding: 0.35rem 0 1.15rem; }
input[type='range'] {
  --p: 0%;
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  margin: 0;
  border-radius: 999px;
  background: linear-gradient(to right, var(--accent) var(--p), var(--surface-3) var(--p));
  box-shadow: inset 0 0 0 1px var(--border);
  cursor: pointer;
  outline: none;
}
input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--surface);
  border: 2px solid var(--accent);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  cursor: grab;
}
input[type='range']::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--surface);
  border: 2px solid var(--accent);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  cursor: grab;
}
input[type='range']:focus-visible::-webkit-slider-thumb { box-shadow: var(--focus-ring); }
.ticks { position: absolute; left: 9px; right: 9px; bottom: 0; height: 1rem; }
.ticks span {
  position: absolute;
  transform: translateX(-50%);
  font-size: 0.68rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.yearbar.static-note {
  right: auto;
  gap: 0.5rem;
  font-size: 0.84rem;
  color: var(--warn-text);
  background: var(--warn-bg);
  border-color: var(--warn-border);
}

/* Mobil: časová osa nahoře přes celou šířku, ať nekoliduje se spodním listem. */
@media (max-width: 760px) {
  .yearbar {
    left: 0.5rem;
    right: 0.5rem;
    top: 0.5rem;
    bottom: auto;
    gap: 0.55rem;
    padding: 0.4rem 0.7rem 0.4rem 0.6rem;
  }
  .year-now { font-size: 1.1rem; min-width: 2.8rem; }
  .year-btns .ui-icon-btn { display: none; }
  .ticks span:not(.edge) { display: none; }
  .ticks span.edge:first-child { transform: none; }
  .ticks span.edge:last-child { transform: translateX(-100%); }
  .play-btn { width: 32px; height: 32px; }
}
</style>
