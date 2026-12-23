<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

defineProps<{
  settings: Record<string, string>
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const navItems = computed<NavigationMenuItem[]>(() => [
  { label: t('nav.projects'), to: localePath('/projets') },
  { label: t('nav.services'), to: localePath('/services') },
  { label: t('nav.about'), to: localePath('/a-propos') },
  { label: t('nav.contact'), to: localePath('/contact') },
])
</script>

<template>
  <UHeader
    :to="localePath('/')"
    mode="slideover"
    toggle-side="right"
    :menu="{
      side: 'right',
      overlay: true,
      ui: {
        overlay: 'bg-black/60',
        content: 'w-[78vw] max-w-xs bg-surface border-l border-line',
      },
    }"
    class="bg-bg/95 border-b border-line backdrop-blur-sm"
    :ui="{
      root: 'sticky top-0 z-40 border-b border-line bg-bg/95',
      container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-20',
      toggle: 'text-ink hover:text-gold',
      content: 'w-[78vw] max-w-xs bg-surface border-l border-line',
    }"
  >
    <template #left>
      <NuxtLink
        :to="localePath('/')"
        class="flex items-center gap-2.5 sm:gap-3 text-ink hover:text-gold transition-colors shrink-0"
      >
        <span class="w-8 h-8 rounded-lg border border-line-gold flex items-center justify-center text-xs font-semibold text-gold">
          VN
        </span>
        <span class="text-base sm:text-lg font-semibold tracking-tight truncate max-w-[170px] sm:max-w-none">
          {{ settings.siteTitle || 'Vianney Ndangang' }}
        </span>
      </NuxtLink>
    </template>

    <UiAppNavMenu
      :items="navItems"
      highlight
      aria-label="Navigation principale"
    />

    <template #right>
      <SiteLanguageSwitch />
    </template>

    <template #body>
      <div class="py-4">
        <UiAppNavMenu
          :items="navItems"
          orientation="vertical"
          variant="pill"
          aria-label="Navigation mobile"
          class="w-full"
        />
      </div>
    </template>
  </UHeader>
</template>
