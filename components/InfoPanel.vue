<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'
import { useRanking } from '~/composables/useRanking'
import { useColorScale } from '~/composables/useColorScale'
import { useCountryMeta } from '~/composables/useCountryMeta'
import { useLabels } from '~/composables/useLabels'
import { formatValue } from '~/composables/useFormat'

const {
  region,
  currentIndicator,
  displayIndicator,
  perCapitaActive,
  setPerCapita,
  selectedIso3,
  selectedCountry,
  selectedYear,
  ready,
  focusCountry,
  openChart,
  selectedNoData,
  clearSelection,
  referenceMode,
  setReferenceMedian,
  regionMedianValue,
} = useWorldStats()
const { ranking, selectedRank } = useRanking()
const { colorFor } = useColorScale()
const { meta } = useCountryMeta()
const { t } = useI18n()
const { label, unit } = useLabels()

const indLabel = computed(() => label(currentIndicator.value, { perCapita: perCapitaActive.value }))
const indUnit = computed(() => unit(currentIndicator.value, perCapitaActive.value))

const tab = ref<'detail' | 'ranking'>('detail')
// výběr země (na mapě, hledáním) → ukaž její detail
watch(selectedIso3, (iso) => {
  if (iso) tab.value = 'detail'
})

// sbalení panelu (na mobilu, kde je panel spodní list)
const collapsed = ref(false)

// rychlý přehled pro prázdný stav: 3 nejlepší a 3 nejhorší
const overview = computed(() => {
  const rows = ranking.value
  if (rows.length < 7) return null
  return { top: rows.slice(0, 3), bottom: rows.slice(-3) }
})

// pozice v žebříčku jako podíl (pro ukazatel pořadí)
const rankPct = computed(() => {
  const r = selectedRank.value
  if (!r || r.total < 2) return null
  return ((r.total - r.rank) / (r.total - 1)) * 100
})
</script>

<template>
  <aside class="panel" :class="{ collapsed }">
    <div class="panel-head">
      <div class="head-text">
        <div class="ui-label">{{ t('panel.statistic') }} · {{ selectedYear }}</div>
        <div class="head-title">
          {{ indLabel }}
          <span class="head-unit">{{ indUnit }}</span>
        </div>
      </div>
      <button
        class="ui-icon-btn bordered panel-toggle"
        :aria-expanded="!collapsed"
        :aria-label="collapsed ? t('panel.expand') : t('panel.collapse')"
        @click="collapsed = !collapsed"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" :style="{ transform: collapsed ? 'rotate(180deg)' : '' }">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>

    <div class="tabs ui-seg" role="tablist">
      <button role="tab" :aria-selected="tab === 'detail'" :class="{ active: tab === 'detail' }" @click="tab = 'detail'">
        {{ t('panel.tabDetail') }}
      </button>
      <button role="tab" :aria-selected="tab === 'ranking'" :class="{ active: tab === 'ranking' }" @click="tab = 'ranking'">
        {{ t('panel.tabRanking') }}
        <span v-if="ready && ranking.length" class="tab-count num">{{ ranking.length }}</span>
      </button>
    </div>

    <div v-show="tab === 'detail'" class="panel-body thin-scroll">
      <label v-if="currentIndicator.perCapita" class="switch-row">
        <span>{{ t('panel.perCapita') }}</span>
        <input
          type="checkbox"
          class="switch"
          :checked="perCapitaActive"
          @change="setPerCapita(($event.target as HTMLInputElement).checked)"
        />
      </label>

      <!-- Reference = medián regionu -->
      <section v-if="referenceMode === 'median'" class="ref">
        <div class="ref-top">
          <div class="ui-label">{{ t('panel.referenceMedian') }}</div>
          <button class="ui-icon-btn" :title="t('panel.cancelMedian')" :aria-label="t('panel.cancelMedian')" @click="setReferenceMedian(false)">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div class="ref-name">{{ region === 'europe' ? t('panel.medianEurope') : t('panel.medianWorld') }}</div>
        <div class="ref-value num">
          <template v-if="!ready"><span class="muted">{{ t('panel.loading') }}</span></template>
          <template v-else-if="regionMedianValue != null">
            {{ formatValue(regionMedianValue, displayIndicator) }}
            <span class="ref-unit">{{ indUnit }}</span>
          </template>
          <span v-else class="muted">{{ t('panel.noData') }}</span>
        </div>
        <p class="ref-hint">{{ t('panel.medianHint') }}</p>
      </section>

      <!-- Reference = vybraná země -->
      <section v-else-if="selectedCountry" class="ref">
        <div class="ref-top">
          <div class="ui-label">{{ t('panel.referenceCountry') }}</div>
          <button class="ui-icon-btn" :title="t('panel.cancelSelect')" :aria-label="t('panel.cancelSelect')" @click="clearSelection()">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div class="ref-name-row">
          <img
            v-if="meta?.flagUrl"
            :src="meta.flagUrl"
            alt=""
            class="flag"
            loading="lazy"
            @error="($event.target as HTMLImageElement).style.display = 'none'"
          />
          <div class="ref-name">{{ selectedCountry.name }}</div>
        </div>

        <div class="ref-value num">
          <template v-if="!ready"><span class="muted">{{ t('panel.loading') }}</span></template>
          <template v-else-if="selectedCountry.value != null">
            {{ formatValue(selectedCountry.value, displayIndicator) }}
            <span class="ref-unit">{{ indUnit }}</span>
          </template>
          <span v-else class="muted">{{ t('panel.noData') }}</span>
        </div>
        <div v-if="ready && selectedCountry.value != null && !selectedCountry.exact && selectedCountry.valueYear" class="year-note">
          {{ t('panel.dataFromYear', { year: selectedCountry.valueYear }) }}
        </div>

        <div v-if="ready && selectedRank" class="rank">
          <div class="rank-line">
            <span>{{ t('panel.rankLabel') }}</span>
            <span class="num"><b>#{{ selectedRank.rank }}</b> {{ t('panel.rankOf', { total: selectedRank.total }) }}</span>
          </div>
          <div v-if="rankPct != null" class="rank-track" aria-hidden="true">
            <span class="rank-dot" :style="{ left: rankPct + '%' }" />
          </div>
          <div class="rank-ends"><span>{{ t('legend.worst') }}</span><span>{{ t('legend.best') }}</span></div>
        </div>

        <div v-if="selectedNoData" class="notice">
          <template v-if="selectedNoData.hasAnyYear">
            {{ t('panel.noDataYear', { country: selectedNoData.name, stat: indLabel, year: selectedYear }) }}
          </template>
          <template v-else>
            {{ t('panel.noDataNone', { country: selectedNoData.name, stat: indLabel }) }}
          </template>
        </div>

        <button class="ui-btn primary wide" :disabled="!ready" @click="openChart()">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18M7 14l4-4 3 3 5-6" />
          </svg>
          {{ t('panel.chartTitle') }}
        </button>

        <dl v-if="meta && (meta.capital || meta.region || meta.incomeLevel)" class="meta">
          <template v-if="meta.capital"><dt>{{ t('panel.capital') }}</dt><dd>{{ meta.capital }}</dd></template>
          <template v-if="meta.region"><dt>{{ t('panel.region') }}</dt><dd>{{ meta.region }}</dd></template>
          <template v-if="meta.incomeLevel"><dt>{{ t('panel.income') }}</dt><dd>{{ meta.incomeLevel }}</dd></template>
        </dl>
      </section>

      <!-- Bez reference -->
      <section v-else class="empty">
        <svg class="empty-ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
        </svg>
        <div class="empty-title">{{ t('panel.emptyTitle') }}</div>
        <p class="empty-text">
          {{ t('panel.emptyText1') }}
          <span class="c-good">{{ t('panel.emptyBetter') }}</span>
          {{ t('panel.emptyOr') }}
          <span class="c-bad">{{ t('panel.emptyWorse') }}</span>.
        </p>
        <button class="ui-btn wide" @click="setReferenceMedian(true)">
          {{ region === 'europe' ? t('panel.compareMedianEurope') : t('panel.compareMedianWorld') }}
        </button>
      </section>

      <section v-if="!selectedCountry && referenceMode !== 'median' && ready && overview" class="overview">
        <div class="ov-block">
          <div class="ui-label">{{ t('panel.top') }}</div>
          <button v-for="r in overview.top" :key="r.iso3" class="ov-row" @click="focusCountry(r.iso3)">
            <span class="ov-rank num">{{ r.rank }}</span>
            <span class="ov-dot" :style="{ background: colorFor(r.iso3) }" />
            <span class="ov-name">{{ r.name }}</span>
            <span class="ov-val num">{{ formatValue(r.value, displayIndicator) }}</span>
          </button>
        </div>
        <div class="ov-block">
          <div class="ui-label">{{ t('panel.bottom') }}</div>
          <button v-for="r in overview.bottom" :key="r.iso3" class="ov-row" @click="focusCountry(r.iso3)">
            <span class="ov-rank num">{{ r.rank }}</span>
            <span class="ov-dot" :style="{ background: colorFor(r.iso3) }" />
            <span class="ov-name">{{ r.name }}</span>
            <span class="ov-val num">{{ formatValue(r.value, displayIndicator) }}</span>
          </button>
        </div>
        <button class="link-btn" @click="tab = 'ranking'">
          {{ t('panel.fullRanking') }}
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </section>

      <MapLegend variant="inline" class="legend-inline" />

      <div v-if="currentIndicator.source === 'static'" class="notice">
        {{ t('panel.staticNote') }}
      </div>
    </div>

    <div v-show="tab === 'ranking'" class="panel-body ranking-body">
      <RankingPanel />
    </div>

    <CountryDisclaimer class="panel-foot" />
  </aside>
</template>

<style scoped>
.panel {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  bottom: 0.75rem;
  width: var(--panel-w);
  display: flex;
  flex-direction: column;
  background: var(--surface);
  color: var(--text-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-panel);
  z-index: 1100;
  font-size: 0.88rem;
  overflow: hidden;
}
.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.95rem 1rem 0.7rem;
}
.head-text { min-width: 0; }
.head-title {
  margin-top: 0.2rem;
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.01em;
}
.head-unit { font-size: 0.78rem; font-weight: 500; color: var(--text-3); margin-left: 0.2rem; white-space: nowrap; }
.panel-toggle { display: none; flex: 0 0 auto; }
.panel-toggle svg { transition: transform 0.2s; }

.tabs { margin: 0 1rem 0.25rem; display: flex; }
.tabs button { flex: 1; justify-content: center; }
.tab-count {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-3);
  background: var(--surface-3);
  border-radius: 5px;
  padding: 0.05rem 0.35rem;
}
.tabs .active .tab-count { background: var(--accent-soft); color: var(--accent-soft-text); }

.panel-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0.75rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.ranking-body { overflow: hidden; padding-bottom: 0.5rem; }

/* přepínač na obyvatele */
.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font-size: 0.84rem;
  color: var(--text-2);
  cursor: pointer;
}
.switch {
  appearance: none;
  flex: 0 0 auto;
  width: 34px;
  height: 20px;
  border-radius: 999px;
  background: var(--border-2);
  position: relative;
  cursor: pointer;
  margin: 0;
  transition: background 0.15s;
}
.switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 0.15s;
}
.switch:checked { background: var(--accent); }
.switch:checked::after { transform: translateX(14px); }
.switch:focus-visible { outline: none; box-shadow: var(--focus-ring); }

/* reference */
.ref { display: flex; flex-direction: column; gap: 0.35rem; }
.ref-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: -0.2rem; }
.ref-top .ui-icon-btn { width: 28px; height: 28px; margin-right: -0.35rem; }
.ref-name-row { display: flex; align-items: center; gap: 0.55rem; }
.flag {
  width: 28px;
  height: auto;
  border-radius: 3px;
  box-shadow: 0 0 0 1px var(--border);
  flex: 0 0 auto;
}
.ref-name { font-size: 1.3rem; font-weight: 700; color: var(--text); letter-spacing: -0.015em; line-height: 1.2; }
.ref-value { font-size: 1.6rem; font-weight: 700; color: var(--text); letter-spacing: -0.02em; line-height: 1.15; margin-top: 0.15rem; }
.ref-unit { font-size: 0.85rem; font-weight: 500; color: var(--text-3); letter-spacing: 0; }
.ref-hint { margin: 0.1rem 0 0; font-size: 0.8rem; line-height: 1.45; color: var(--text-3); }
.year-note { font-size: 0.76rem; color: var(--text-3); }
.muted { color: var(--text-muted); font-weight: 500; font-size: 1rem; }

.rank { margin: 0.45rem 0 0.2rem; }
.rank-line { display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--text-3); }
.rank-line b { color: var(--text); font-weight: 700; }
.rank-track {
  position: relative;
  height: 6px;
  margin: 0.45rem 0 0.3rem;
  border-radius: 999px;
  background: linear-gradient(to right, var(--bad-fill), var(--nodata-fill) 50%, var(--good-fill));
  opacity: 0.9;
}
.rank-dot {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--selected-fill);
  border: 2.5px solid var(--surface);
  box-shadow: 0 0 0 1px var(--border-2);
  transform: translate(-50%, -50%);
}
.rank-ends { display: flex; justify-content: space-between; font-size: 0.68rem; color: var(--text-muted); }

.wide { width: 100%; margin-top: 0.5rem; height: 38px; }

.meta {
  margin: 0.4rem 0 0;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border);
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.35rem 0.9rem;
  font-size: 0.82rem;
}
.meta dt { color: var(--text-3); }
.meta dd { margin: 0; color: var(--text); text-align: right; }

/* prázdný stav */
.empty { display: flex; flex-direction: column; align-items: flex-start; gap: 0.4rem; padding: 0.2rem 0 0; }
.empty-ico {
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 9px;
  padding: 7px;
  width: 36px;
  height: 36px;
}
.empty-title { margin-top: 0.3rem; font-size: 1rem; font-weight: 700; color: var(--text); }
.empty-text { margin: 0; line-height: 1.5; color: var(--text-2); font-size: 0.86rem; }
.c-good { color: var(--good); font-weight: 600; }
.c-bad { color: var(--bad); font-weight: 600; }
.empty .wide { margin-top: 0.4rem; }

.overview { display: flex; flex-direction: column; gap: 0.8rem; padding-top: 0.9rem; border-top: 1px solid var(--border); }
.ov-block { display: flex; flex-direction: column; gap: 0.1rem; }
.ov-block .ui-label { margin-bottom: 0.25rem; }
.ov-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.38rem 0.45rem;
  margin: 0 -0.45rem;
  width: calc(100% + 0.9rem);
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  font-size: 0.85rem;
  text-align: left;
  cursor: pointer;
}
.ov-row:hover { background: var(--surface-hover); color: var(--text); }
.ov-rank { min-width: 1.6rem; text-align: right; font-size: 0.78rem; color: var(--text-muted); }
.ov-dot { width: 10px; height: 10px; border-radius: 3px; flex: 0 0 auto; }
.ov-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ov-val { color: var(--text); font-size: 0.82rem; white-space: nowrap; }
.link-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border: none;
  background: transparent;
  padding: 0.2rem 0;
  color: var(--accent);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}
.link-btn:hover { color: var(--accent-strong); text-decoration: underline; text-underline-offset: 3px; }

.notice {
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--warn-text);
  background: var(--warn-bg);
  border: 1px solid var(--warn-border);
  padding: 0.6rem 0.7rem;
  border-radius: var(--radius-sm);
}

.legend-inline { display: none; }
.panel-foot { flex: 0 0 auto; }

@media (max-width: 1000px) {
  .panel { --panel-w: 300px; }
}

/* Mobil: panel jako spodní list přes celou šířku, sbalitelný. */
@media (max-width: 760px) {
  .panel {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: auto;
    height: 46vh;
    border-radius: 16px 16px 0 0;
    border-bottom: none;
  }
  .panel.collapsed { height: auto; }
  .panel-head { padding: 0.75rem 0.9rem 0.55rem; }
  .panel-toggle { display: inline-flex; }
  .tabs { margin: 0 0.9rem 0.2rem; }
  .panel.collapsed .tabs,
  .panel.collapsed .panel-body,
  .panel.collapsed .panel-foot { display: none !important; }
  .panel-body { padding: 0.65rem 0.9rem 0.9rem; }
  .legend-inline { display: grid; }
  .panel-foot { display: none; }
}
</style>
