<script setup lang="ts">
const model = defineModel<boolean>()

defineProps<{
  label: string
  disabled?: boolean
}>()
</script>

<template>
  <UCheckbox
    v-model="model"
    :label="label"
    :disabled="disabled"
    color="primary"
  />
</template>
