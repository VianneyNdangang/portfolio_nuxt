<script setup lang="ts">
const model = defineModel<number>({ default: 5 })

withDefaults(
  defineProps<{
    id?: string
    length?: number
    readonly?: boolean
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg' | 'xl'
  }>(),
  {
    id: undefined,
    length: 5,
    readonly: false,
    disabled: false,
    size: 'lg',
  },
)
</script>

<template>
  <UInputRating
    :id="id"
    v-model="model"
    :length="length"
    :readonly="readonly"
    :disabled="disabled"
    :size="size"
    :hoverable="!readonly"
    color="primary"
  />
</template>
