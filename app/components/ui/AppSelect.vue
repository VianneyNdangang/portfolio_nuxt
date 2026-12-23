<script setup lang="ts">
const model = defineModel<string | number>()

withDefaults(
  defineProps<{
    id?: string
    items: Array<{ label: string; value: string | number }>
    placeholder?: string
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    id: undefined,
    placeholder: undefined,
    disabled: false,
    size: 'lg',
  },
)
</script>

<template>
  <USelect
    :id="id"
    v-model="model"
    :items="items"
    value-key="value"
    :placeholder="placeholder"
    :disabled="disabled"
    :size="size"
    class="w-full"
    :ui="{
      base: 'w-full rounded-lg bg-bg text-ink',
    }"
  />
</template>
