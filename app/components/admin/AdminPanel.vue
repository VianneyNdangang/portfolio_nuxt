<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar :title="title" class="border-b border-line bg-bg/95">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template v-if="$slots.right" #right>
          <slot name="right" />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar v-if="$slots.toolbar" class="border-b border-line bg-surface/60">
        <slot name="toolbar" />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="max-w-6xl mx-auto w-full p-6 md:p-8 lg:p-10 space-y-8">
        <p v-if="subtitle" class="text-xs uppercase tracking-[0.2em] text-gold">
          {{ subtitle }}
        </p>
        <slot />
      </div>
    </template>
  </UDashboardPanel>
</template>
