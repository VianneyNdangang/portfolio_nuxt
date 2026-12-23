<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    label: undefined,
    size: 'md',
  },
)
</script>

<template>
  <span class="inline-flex items-center gap-2 text-ink-muted" role="status" aria-live="polite">
    <span
      class="inline-block animate-spin rounded-full border-2 border-line border-t-gold"
      :class="
        size === 'sm'
          ? 'h-4 w-4'
          : size === 'lg'
            ? 'h-7 w-7'
            : 'h-5 w-5'
      "
      aria-hidden="true"
    />
    <span v-if="label" class="text-xs">{{ label }}</span>
  </span>
</template>
