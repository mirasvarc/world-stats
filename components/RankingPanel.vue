<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'
import { useRanking } from '~/composables/useRanking'
import { useColorScale } from '~/composables/useColorScale'
import { useLabels } from '~/composables/useLabels'
import { formatValue, normalizeText } from '~/composables/useFormat'
import { CONTINENTS } from '~/composables/useContinents'
import { exportRankingCsv } from '~/composables/useExport'

const { region, selectedIso3, currentIndicator, displayIndicator, perCapitaActive, selectedYear, ready, focusCountry } = useWorldStats()
const { ranking } = useRanking()
const { colorFor } = useColorScale()
const { t } = useI18n()
const { label, unit, continent: contLabel } = useLabels()

const search = ref('')
const continent = ref<string>('') // '' = vše

const filtered = computed(() => {
  const q = normalizeText(search.value.trim())
  const cont = continent.value
  return ranking.value.filter((r) => {
    if (cont && r.continent !== cont) return false
    if (q && !normalizeText(r.name).includes(q)) return false
    return true
  })
})

function onExport() {
  exportRankingCsv(filtered.value, displayIndicator.value, {
    label: label(currentIndicator.value, { perCapita: perCapitaActive.value }),
    unit: unit(currentIndicator.value, perCapitaActive.value),
    year: selectedYear.value,
    cols: { rank: t('ranking.colRank'), country: t('ranking.colCountry'), continent: t('ranking.colContinent') },
    cont: contLabel,
  })
}
</script>

<template>
  <div class="rank-wrap">
    <div v-if="ready" class="rank-filters">
      <div class="rank-search">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
        </svg>
        <input v-model="search" class="ui-input" type="text" :placeholder="t('ranking.search')" spellcheck="false" />
        <button v-if="search" class="rank-search-clear" :aria-label="t('chart.remove')" @click="search = ''">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div class="rank-row2">
        <select v-if="region !== 'europe'" v-model="continent" class="ui-input rank-cont" :aria-label="t('ranking.allContinents')">
          <option value="">{{ t('ranking.allContinents') }}</option>
          <option v-for="c in CONTINENTS" :key="c" :value="c">{{ contLabel(c) }}</option>
        </select>
        <button
          v-if="filtered.length"
          class="ui-btn rank-csv"
          :title="t('ranking.csvTitle')"
          @click="onExport"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />
          </svg>
          CSV
        </button>
      </div>
    </div>

    <div class="rank-cols">
      <span>{{ t('ranking.colCountry') }}</span>
      <span>{{ t('ranking.colValue', { year: selectedYear }) }}</span>
    </div>

    <!-- skeleton při načítání -->
    <div v-if="!ready" class="rank-skeleton">
      <div v-for="i in 10" :key="i" class="sk-row">
        <span class="sk-bar sk-num" />
        <span class="sk-bar sk-name" />
        <span class="sk-bar sk-val" />
      </div>
    </div>

    <div v-else-if="filtered.length === 0" class="rank-empty">{{ t('ranking.nothing') }}</div>
    <ol v-else class="rank-list thin-scroll">
      <li
        v-for="row in filtered"
        :key="row.iso3"
        :class="{ active: row.iso3 === selectedIso3 }"
        tabindex="0"
        @click="focusCountry(row.iso3)"
        @keydown.enter="focusCountry(row.iso3)"
      >
        <span class="rank-num num">{{ row.rank }}</span>
        <span class="rank-dot" :style="{ background: colorFor(row.iso3) }" />
        <span class="rank-name">{{ row.name }}</span>
        <span class="rank-val num">{{ formatValue(row.value, displayIndicator) }}</span>
      </li>
    </ol>
    <div v-if="ready && ranking.length" class="rank-foot">{{ t('ranking.footnote', { n: ranking.length }) }}</div>
  </div>
</template>

<style scoped>
.rank-wrap { display: flex; flex-direction: column; min-height: 0; height: 100%; }
.rank-filters { display: grid; gap: 0.45rem; margin-bottom: 0.6rem; }
.rank-search { position: relative; color: var(--text-muted); }
.rank-search > svg { position: absolute; left: 0.65rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
.rank-search .ui-input { padding-left: 2rem; padding-right: 2rem; }
.rank-search-clear {
  position: absolute;
  right: 0.35rem;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.3rem;
  border-radius: 5px;
}
.rank-search-clear:hover { color: var(--text); background: var(--surface-hover); }
.rank-row2 { display: flex; gap: 0.45rem; }
.rank-cont { flex: 1; min-width: 0; }
.rank-csv { flex: 0 0 auto; margin-left: auto; }
.rank-cols {
  display: flex;
  justify-content: space-between;
  padding: 0.35rem 0.5rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}
.rank-empty { font-size: 0.84rem; color: var(--text-3); padding: 1rem 0.5rem; text-align: center; }
.rank-list {
  list-style: none;
  margin: 0;
  padding: 0.25rem 0 0;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}
.rank-list li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.4rem 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--text-2);
  outline: none;
}
.rank-list li:hover,
.rank-list li:focus-visible { background: var(--surface-hover); color: var(--text); }
.rank-list li.active { background: var(--accent-soft); color: var(--accent-soft-text); font-weight: 600; }
.rank-num { min-width: 1.6rem; text-align: right; color: var(--text-muted); font-size: 0.78rem; }
.rank-list li.active .rank-num { color: var(--accent-soft-text); }
.rank-dot { width: 10px; height: 10px; border-radius: 3px; flex: 0 0 auto; }
.rank-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rank-val { color: var(--text); white-space: nowrap; font-size: 0.82rem; }
.rank-list li.active .rank-val { color: var(--accent-soft-text); }
.rank-foot { padding: 0.5rem 0.5rem 0; font-size: 0.72rem; color: var(--text-muted); border-top: 1px solid var(--border); }

/* skeleton */
.rank-skeleton { display: grid; gap: 0.7rem; padding: 0.7rem 0.5rem; }
.sk-row { display: flex; align-items: center; gap: 0.55rem; }
.sk-bar {
  height: 10px;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--surface-3) 25%, var(--border) 37%, var(--surface-3) 63%);
  background-size: 400% 100%;
  animation: sk 1.3s ease infinite;
}
.sk-num { width: 1.4rem; }
.sk-name { flex: 1; }
.sk-val { width: 3rem; }
@keyframes sk {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .sk-bar { animation: none; }
}
</style>
