<script setup lang="ts">
withDefaults(
  defineProps<{
    gold?: boolean
    bodyClass?: string
  }>(),
  {
    gold: false,
    bodyClass: undefined,
  },
)
</script>

<template>
  <UCard
    class="rounded-md bg-surface border border-line overflow-hidden transition-colors duration-300"
    :ui="{
      root: 'rounded-md bg-surface ring-0',
      header: 'border-b border-line px-6 py-5',
      body: bodyClass ?? 'p-6',
      footer: 'border-t border-line px-6 py-4',
    }"
  >
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <slot />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </UCard>
</template>
