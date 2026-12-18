<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'
import { useLeafletMap } from '~/composables/useLeafletMap'

const { loading, errorMsg } = useWorldStats()
const { t } = useI18n()

const mapEl = ref<HTMLElement | null>(null)
useLeafletMap(mapEl)
</script>

<template>
  <div class="wrap">
    <AppHeader />

    <main class="mapbox">
      <div ref="mapEl" class="map" />

      <Transition name="toast">
        <div v-if="loading && !errorMsg" class="toast" role="status">
          <span class="spinner" /> {{ t('loadingData') }}
        </div>
      </Transition>
      <div v-if="errorMsg" class="toast error" role="alert">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 8v5M12 16.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
        </svg>
        {{ errorMsg }}
      </div>

      <MapLegend variant="float" />
      <YearSlider />
      <InfoPanel />
    </main>

    <ChartModal />
    <ScatterModal />
  </div>
</template>

<style scoped>
.wrap {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}
.mapbox { position: relative; flex: 1; min-height: 0; }
.map { position: absolute; inset: 0; background: var(--map-bg); }
.toast {
  position: absolute;
  top: 0.75rem;
  left: calc((100% - var(--panel-w) - 1.5rem) / 2);
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.55rem;
  background: var(--surface);
  color: var(--text-2);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-panel);
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 500;
  z-index: 1200;
  white-space: nowrap;
}
.toast.error {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 40%, var(--border));
  white-space: normal;
  max-width: min(520px, 90vw);
  border-radius: var(--radius);
}
.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid var(--border-2);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.toast-enter-active, .toast-leave-active { transition: opacity 0.2s, transform 0.2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, -6px); }

@media (max-width: 760px) {
  .toast { left: 50%; top: 4.2rem; }
  .map :deep(.leaflet-control-zoom) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .spinner { animation: none; }
  .toast-enter-active, .toast-leave-active { transition: none; }
}
</style>
