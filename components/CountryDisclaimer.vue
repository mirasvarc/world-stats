<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="disclaimer">
    {{ t('disclaimer.sources') }}
    <a href="https://data.worldbank.org/" target="_blank" rel="noopener noreferrer">World Bank</a>,
    <a href="https://ec.europa.eu/eurostat" target="_blank" rel="noopener noreferrer">Eurostat</a>,
    <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>,
    {{ t('disclaimer.tiles') }} © Esri.
    {{ t('disclaimer.text') }} {{ t('disclaimer.avgWage') }}
  </div>
</template>

<style scoped>
.disclaimer {
  padding: 0.6rem 1rem 0.7rem;
  border-top: 1px solid var(--border);
  background: var(--surface-2);
  font-size: 0.68rem;
  line-height: 1.45;
  color: var(--text-3);
}
.disclaimer a { color: var(--text-2); text-decoration: underline; text-decoration-color: var(--border-2); text-underline-offset: 2px; }
.disclaimer a:hover { color: var(--text); text-decoration-color: currentColor; }
</style>
