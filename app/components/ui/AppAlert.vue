<script setup lang="ts">
withDefaults(
  defineProps<{
    color?: 'primary' | 'error' | 'neutral'
    title?: string
    description?: string
  }>(),
  {
    color: 'primary',
    title: undefined,
    description: undefined,
  },
)
</script>

<template>
  <UAlert
    :color="color"
    variant="subtle"
    :title="title"
    :description="description"
    class="rounded-lg"
  />
</template>
