<script setup lang="ts">
const { data: settingsData } = await useFetch<{ settings: Record<string, string> }>('/api/site/settings', {
  key: 'layout-settings',
})
const settings = computed(() => settingsData.value?.settings || {})
</script>

<template>
  <div class="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
    <SiteAmbientBackground />
    <a href="#main-content" class="skip-link">Aller au contenu principal</a>
    <SiteHeader :settings="settings" />
    <UMain id="main-content" class="relative z-10 flex-1 w-full min-w-0">
      <slot />
    </UMain>
    <SiteFooter :settings="settings" class="relative z-10" />
  </div>
</template>
