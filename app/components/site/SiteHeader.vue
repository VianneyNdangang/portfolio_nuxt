<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

defineProps<{
  settings: Record<string, string>
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const menuOpen = ref(false)
const route = useRoute()

watch(
  () => route.path,
  () => {
    menuOpen.value = false
  },
)

const navItems = computed<NavigationMenuItem[]>(() => [
  { label: t('nav.projects'), to: localePath('/projets') },
  { label: t('nav.services'), to: localePath('/services') },
  { label: t('nav.about'), to: localePath('/a-propos') },
  { label: t('nav.contact'), to: localePath('/contact') },
])
</script>

<template>
  <header class="border-b border-line bg-bg/95 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between gap-6">
      <NuxtLink
        :to="localePath('/')"
        class="flex items-center gap-3 text-ink hover:text-gold transition-colors shrink-0"
      >
        <span class="w-8 h-8 rounded-lg border border-line-gold flex items-center justify-center text-xs font-semibold text-gold">
          VN
        </span>
        <span class="text-lg font-semibold tracking-tight">
          {{ settings.siteTitle || 'Vianney Ndangang' }}
        </span>
      </NuxtLink>

      <div class="hidden md:flex items-center gap-5 flex-1 justify-end">
        <UiAppNavMenu
          :items="navItems"
          highlight
          aria-label="Navigation principale"
        />
        <SiteLanguageSwitch />
      </div>

      <div class="flex md:hidden items-center gap-3">
        <SiteLanguageSwitch />
        <UiAppButton
          variant="outline"
          size="sm"
          class="uppercase tracking-[0.16em]"
          :aria-expanded="menuOpen"
          aria-controls="mobile-nav"
          @click="menuOpen = !menuOpen"
        >
          {{ menuOpen ? 'Fermer' : 'Menu' }}
        </UiAppButton>
      </div>
    </div>

    <div
      v-if="menuOpen"
      id="mobile-nav"
      class="md:hidden border-t border-line bg-surface px-4 py-4"
    >
      <UiAppNavMenu
        :items="navItems"
        orientation="vertical"
        aria-label="Navigation mobile"
        class="w-full"
      />
    </div>
  </header>
</template>
