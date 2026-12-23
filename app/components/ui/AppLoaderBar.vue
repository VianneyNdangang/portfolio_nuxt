<script setup lang="ts">
withDefaults(
  defineProps<{
    value?: number
    max?: number
  }>(),
  {
    value: undefined,
    max: 100,
  },
)
</script>

<template>
  <UProgress
    :model-value="value"
    :max="max"
    color="primary"
    size="xs"
    animation="swing"
  />
</template>
