<script setup lang="ts">
// Vyhledávání země v horní liště – výběr přiblíží mapu a označí zemi referenční.
import { useWorldStats } from '~/composables/useWorldStats'
import { useGeo } from '~/composables/useGeo'
import { normalizeText } from '~/composables/useFormat'
import { isEuropean } from '~/composables/useContinents'

const { region, focusCountry } = useWorldStats()
const { nameMap, countryIds } = useGeo()
const { t } = useI18n()

const query = ref('')
const open = ref(false)
const activeIdx = ref(0)
const rootEl = ref<HTMLElement | null>(null)

const allCountries = computed(() =>
  Array.from(countryIds.value)
    .filter((iso3) => region.value !== 'europe' || isEuropean(iso3))
    .map((iso3) => ({ iso3, name: nameMap.value[iso3] ?? iso3 }))
    .sort((a, b) => a.name.localeCompare(b.name, 'cs'))
)

const results = computed(() => {
  const q = normalizeText(query.value.trim())
  if (!q) return []
  return allCountries.value
    .filter((c) => normalizeText(c.name).includes(q))
    .slice(0, 8)
})

function pick(iso3: string) {
  focusCountry(iso3)
  query.value = ''
  open.value = false
}

function onInput() {
  open.value = true
  activeIdx.value = 0
}

function onKeydown(e: KeyboardEvent) {
  if (!results.value.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value + 1) % results.value.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value - 1 + results.value.length) % results.value.length
  } else if (e.key === 'Enter') {
    const r = results.value[activeIdx.value]
    if (r) pick(r.iso3)
  } else if (e.key === 'Escape') {
    open.value = false
  }
}

function onDocClick(e: MouseEvent) {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="rootEl" class="csearch">
    <svg class="csearch-ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
        d="M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z"
      />
    </svg>
    <input
      v-model="query"
      type="text"
      :placeholder="t('header.searchCountry')"
      spellcheck="false"
      :aria-label="t('header.searchCountry')"
      @input="onInput"
      @focus="open = true"
      @keydown="onKeydown"
    />
    <ul v-if="open && results.length" class="csearch-list">
      <li
        v-for="(r, i) in results"
        :key="r.iso3"
        :class="{ active: i === activeIdx }"
        @mouseenter="activeIdx = i"
        @mousedown.prevent="pick(r.iso3)"
      >
        {{ r.name }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.csearch { position: relative; display: inline-flex; align-items: center; }
.csearch-ico {
  position: absolute;
  left: 0.6rem;
  color: var(--text-muted);
  pointer-events: none;
}
.csearch input {
  height: 34px;
  padding: 0 0.6rem 0 2rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-2);
  background: var(--surface-2);
  color: var(--text);
  font-size: 0.85rem;
  width: 11rem;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s, width 0.2s;
}
.csearch input::placeholder { color: var(--text-muted); }
.csearch input:focus { border-color: var(--accent); box-shadow: var(--focus-ring); background: var(--surface); width: 13rem; }
.csearch-list {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  min-width: 13rem;
  margin: 0;
  padding: 0.3rem;
  list-style: none;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
  z-index: 2000;
  max-height: 280px;
  overflow-y: auto;
}
.csearch-list li {
  padding: 0.45rem 0.6rem;
  border-radius: 6px;
  font-size: 0.86rem;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.csearch-list li.active { background: var(--surface-hover); }
@media (prefers-reduced-motion: reduce) {
  .csearch input { transition: none; }
}
</style>
