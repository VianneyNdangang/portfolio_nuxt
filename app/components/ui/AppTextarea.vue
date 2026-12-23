<script setup lang="ts">
const model = defineModel<string>()

withDefaults(
  defineProps<{
    id?: string
    rows?: number
    placeholder?: string
    required?: boolean
    disabled?: boolean
  }>(),
  {
    id: undefined,
    rows: 4,
    placeholder: undefined,
    required: false,
    disabled: false,
  },
)
</script>

<template>
  <UTextarea
    :id="id"
    v-model="model"
    :rows="rows"
    :placeholder="placeholder"
    :required="required"
    :disabled="disabled"
    class="w-full"
    :ui="{
      base: 'rounded-lg bg-bg text-ink placeholder:text-ink-muted/60',
    }"
  />
</template>
