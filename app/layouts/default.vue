<script setup lang="ts">
const { data: settingsData } = await useFetch<{ settings: Record<string, string> }>('/api/site/settings', {
  key: 'layout-settings',
})
const settings = computed(() => settingsData.value?.settings || {})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-bg text-ink">
    <a href="#main-content" class="skip-link">Aller au contenu principal</a>
    <SiteHeader :settings="settings" />
    <main id="main-content" class="flex-1">
      <slot />
    </main>
    <SiteFooter :settings="settings" />
  </div>
</template>
