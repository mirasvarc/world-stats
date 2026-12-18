<script setup lang="ts">
import { useWorldStats } from '~/composables/useWorldStats'
import { useShareLink } from '~/composables/useShareLink'

const { region, setRegion, openScatter, darkMode, toggleTheme } = useWorldStats()
const { copied, copyLink } = useShareLink()
const { t, locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()

// Odkaz na repozitář – uprav podle svého GitHub účtu.
const GITHUB_URL = 'https://github.com/mirasvarc/world-stats'
</script>

<template>
  <header class="topbar">
    <div class="brand">
      <AppLogo class="logo" />
      <span class="brand-name">{{ t('brand') }}</span>
    </div>

    <div class="main-controls">
      <div class="ui-seg region" role="group" :aria-label="t('header.region')">
        <button
          :class="{ active: region === 'world' }"
          :aria-pressed="region === 'world'"
          @click="setRegion('world')"
        >{{ t('header.regionWorld') }}</button>
        <button
          :class="{ active: region === 'europe' }"
          :aria-pressed="region === 'europe'"
          @click="setRegion('europe')"
        >{{ t('header.regionEurope') }}</button>
      </div>
      <IndicatorPicker class="picker" />
    </div>

    <div class="actions">
      <CountrySearch class="search" />

      <button class="ui-btn act-btn" :title="t('scatter.title')" @click="openScatter()">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 3v18h18" />
            <circle cx="8" cy="15" r="1.4" /><circle cx="12" cy="11" r="1.4" /><circle cx="16" cy="12.5" r="1.4" /><circle cx="18.5" cy="7" r="1.4" />
          </g>
        </svg>
        <span class="act-label">{{ t('header.correlation') }}</span>
      </button>

      <button class="ui-btn act-btn" :class="{ ok: copied }" :title="t('header.share')" @click="copyLink">
        <svg v-if="!copied" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12l5 5 9-10" />
        </svg>
        <span class="act-label">{{ copied ? t('header.copied') : t('header.share') }}</span>
      </button>

      <span class="divider" aria-hidden="true" />

      <div class="ui-seg lang" role="group" :aria-label="t('header.language')">
        <NuxtLink :to="switchLocalePath('cs')" :class="{ active: locale === 'cs' }">CZ</NuxtLink>
        <NuxtLink :to="switchLocalePath('en')" :class="{ active: locale === 'en' }">EN</NuxtLink>
      </div>
      <button
        class="ui-icon-btn"
        :title="darkMode ? t('header.light') : t('header.dark')"
        :aria-label="darkMode ? t('header.light') : t('header.dark')"
        @click="toggleTheme"
      >
        <svg v-if="darkMode" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
          </g>
        </svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      </button>
      <a
        class="ui-icon-btn github"
        :href="GITHUB_URL"
        target="_blank"
        rel="noopener noreferrer"
        :title="t('header.sourceCode')"
        aria-label="GitHub"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.75.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.42.37.8 1.1.8 2.22v3.29c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"
          />
        </svg>
      </a>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  min-height: var(--header-h);
  padding: 0.55rem 1rem;
  background: var(--bar);
  color: var(--bar-text);
  border-bottom: 1px solid var(--border);
  position: relative;
  z-index: 1300;
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-weight: 700;
  font-size: 0.98rem;
  letter-spacing: -0.01em;
  white-space: nowrap;
  flex: 0 0 auto;
}
.logo { width: 28px; height: 28px; display: block; }
.main-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1 1 auto;
  min-width: 0;
}
.picker { flex: 1 1 360px; max-width: 440px; }
.actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex: 0 0 auto;
}
.search { margin-right: 0.35rem; }
.act-btn.ok { color: var(--good); border-color: var(--good); }
.divider { width: 1px; height: 22px; background: var(--border); margin: 0 0.35rem; }
.lang a { padding: 0 0.55rem; font-size: 0.75rem; font-weight: 600; }

@media (max-width: 1280px) {
  .act-label { display: none; }
  .act-btn { width: 34px; padding: 0; }
  .brand-name { display: none; }
}
@media (max-width: 1000px) {
  .search { display: none; }
}

/* Mobil: dva řádky – značka + akce nahoře, region + statistika pod tím. */
@media (max-width: 760px) {
  .topbar {
    flex-wrap: wrap;
    gap: 0.5rem 0.6rem;
    padding: 0.5rem 0.65rem 0.6rem;
  }
  .brand-name { display: inline; font-size: 0.92rem; }
  .brand { flex: 1 1 auto; }
  .logo { width: 24px; height: 24px; }
  .actions { gap: 0.15rem; }
  .divider, .github { display: none; }
  .act-btn { border-color: transparent; background: transparent; color: var(--text-3); }
  .main-controls { order: 3; flex: 1 1 100%; gap: 0.5rem; }
  .picker { flex: 1 1 auto; max-width: none; }
  .region button { padding: 0 0.55rem; }
}
@media (max-width: 480px) {
  .brand-name { display: none; }
}
</style>
