<script setup lang="ts">
defineProps<{
  label: string
  name?: string
  error?: string
  hint?: string
  forId?: string
}>()
</script>

<template>
  <UFormField
    :label="label"
    :error="error"
    :hint="hint"
    :name="name || forId"
    :ui="{
      label: 'text-xs uppercase tracking-[0.14em] text-ink-muted font-normal mb-2',
      hint: 'text-xs text-ink-muted/80',
      error: 'text-xs text-red-400 mt-1',
    }"
  >
    <slot />
  </UFormField>
</template>
