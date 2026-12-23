<script setup lang="ts">
withDefaults(
  defineProps<{
    className?: string
  }>(),
  {
    className: 'h-4 w-full',
  },
)
</script>

<template>
  <USkeleton class="rounded-md bg-surface-raised" :class="className" />
</template>
