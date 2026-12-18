<script setup lang="ts">
// Výběr statistiky: tlačítko s aktuální statistikou + rozbalovací seznam
// s vyhledáváním (bez ohledu na diakritiku), seskupený podle kategorií.
// Ovládání klávesnicí: ↑/↓ pohyb, Enter výběr, Esc zavřít.
import { groupedIndicators } from '~/composables/useIndicators'
import { useWorldStats } from '~/composables/useWorldStats'
import { useLabels } from '~/composables/useLabels'
import { normalizeText } from '~/composables/useFormat'

const { region, selectedIndicatorId, currentIndicator } = useWorldStats()
const { label, unit, group } = useLabels()
const { t } = useI18n()

const open = ref(false)
const query = ref('')
const activeId = ref<string | null>(null)
const rootEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const listEl = ref<HTMLElement | null>(null)

const groups = computed(() => {
  const q = normalizeText(query.value.trim())
  return groupedIndicators(region.value)
    .map((g) => ({
      name: g.name,
      items: g.items.filter(
        (ind) => !q || normalizeText(label(ind)).includes(q) || normalizeText(group(g.name)).includes(q)
      ),
    }))
    .filter((g) => g.items.length)
})
const flat = computed(() => groups.value.flatMap((g) => g.items))

async function show() {
  open.value = true
  query.value = ''
  activeId.value = selectedIndicatorId.value
  await nextTick()
  inputEl.value?.focus()
  scrollActive()
}
function hide() {
  open.value = false
}
function toggle() {
  open.value ? hide() : show()
}

function pick(id: string) {
  selectedIndicatorId.value = id
  hide()
}

function scrollActive() {
  nextTick(() => {
    const el = listEl.value?.querySelector<HTMLElement>('[data-active="true"]')
    el?.scrollIntoView({ block: 'nearest' })
  })
}

watch(query, () => {
  activeId.value = flat.value[0]?.id ?? null
})

function onKeydown(e: KeyboardEvent) {
  const items = flat.value
  if (e.key === 'Escape') {
    e.preventDefault()
    hide()
    return
  }
  if (!items.length) return
  const idx = Math.max(0, items.findIndex((i) => i.id === activeId.value))
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeId.value = items[(idx + 1) % items.length].id
    scrollActive()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeId.value = items[(idx - 1 + items.length) % items.length].id
    scrollActive()
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (activeId.value) pick(activeId.value)
  }
}

function onDocClick(e: MouseEvent) {
  if (open.value && rootEl.value && !rootEl.value.contains(e.target as Node)) hide()
}
onMounted(() => document.addEventListener('mousedown', onDocClick))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocClick))
</script>

<template>
  <div ref="rootEl" class="ipick">
    <button
      class="ipick-btn"
      :class="{ open }"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <span class="ipick-text">
        <span class="ipick-group">{{ group(currentIndicator.group) }}</span>
        <span class="ipick-label">{{ label(currentIndicator) }}</span>
      </span>
      <svg class="ipick-chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <div v-if="open" class="ipick-pop" @keydown="onKeydown">
      <div class="ipick-search">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
        </svg>
        <input
          ref="inputEl"
          v-model="query"
          type="text"
          :placeholder="t('picker.search')"
          :aria-label="t('picker.search')"
          spellcheck="false"
          autocomplete="off"
        />
      </div>
      <div ref="listEl" class="ipick-list thin-scroll" role="listbox">
        <div v-if="!flat.length" class="ipick-empty">{{ t('picker.nothing') }}</div>
        <div v-for="g in groups" :key="g.name" class="ipick-group-block">
          <div class="ipick-group-title">{{ group(g.name) }}</div>
          <button
            v-for="ind in g.items"
            :key="ind.id"
            class="ipick-item"
            role="option"
            :aria-selected="ind.id === selectedIndicatorId"
            :data-active="ind.id === activeId"
            :class="{ active: ind.id === activeId, selected: ind.id === selectedIndicatorId }"
            @mouseenter="activeId = ind.id"
            @click="pick(ind.id)"
          >
            <span class="ipick-item-label">{{ label(ind) }}</span>
            <span class="ipick-item-unit">{{ unit(ind) }}</span>
            <svg v-if="ind.id === selectedIndicatorId" class="ipick-check" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12l5 5 9-10" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ipick { position: relative; min-width: 0; }
.ipick-btn {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  min-width: 0;
  height: 42px;
  padding: 0 0.7rem 0 0.85rem;
  border: 1px solid var(--border-2);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.ipick-btn:hover { border-color: var(--text-muted); }
.ipick-btn.open,
.ipick-btn:focus-visible { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }
.ipick-text { display: flex; flex-direction: column; min-width: 0; flex: 1; line-height: 1.15; }
.ipick-group {
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-3);
}
.ipick-label {
  font-size: 0.92rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ipick-chev { color: var(--text-3); flex: 0 0 auto; transition: transform 0.15s; }
.ipick-btn.open .ipick-chev { transform: rotate(180deg); }

.ipick-pop {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: max(100%, 380px);
  max-width: calc(100vw - 1.5rem);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
  z-index: 2000;
  overflow: hidden;
}
.ipick-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.85rem;
  border-bottom: 1px solid var(--border);
  color: var(--text-3);
}
.ipick-search input {
  flex: 1;
  height: 44px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 0.9rem;
}
.ipick-search input::placeholder { color: var(--text-muted); }
.ipick-list { max-height: min(60vh, 460px); overflow-y: auto; padding: 0.35rem; }
.ipick-group-block + .ipick-group-block { margin-top: 0.35rem; }
.ipick-group-title {
  padding: 0.5rem 0.6rem 0.3rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-3);
}
.ipick-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.45rem 0.6rem;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  font-size: 0.86rem;
  text-align: left;
  cursor: pointer;
}
.ipick-item.active { background: var(--surface-hover); color: var(--text); }
.ipick-item.selected { color: var(--accent-soft-text); font-weight: 600; }
.ipick-item.selected.active { background: var(--accent-soft); }
.ipick-item-label { flex: 1; min-width: 0; }
.ipick-item-unit { font-size: 0.74rem; color: var(--text-muted); white-space: nowrap; font-weight: 400; }
.ipick-check { color: var(--accent); flex: 0 0 auto; }
@media (max-width: 760px) {
  .ipick-pop { left: auto; right: 0; width: calc(100vw - 1.3rem); }
}
.ipick-empty { padding: 1.2rem; text-align: center; color: var(--text-3); font-size: 0.85rem; }
</style>
