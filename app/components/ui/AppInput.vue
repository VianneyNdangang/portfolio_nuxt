<script setup lang="ts">
const model = defineModel<string | number>()

withDefaults(
  defineProps<{
    id?: string
    type?: string
    placeholder?: string
    required?: boolean
    autocomplete?: string
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: undefined,
    required: false,
    autocomplete: undefined,
    disabled: false,
    size: 'lg',
  },
)
</script>

<template>
  <UInput
    :id="id"
    v-model="model"
    :type="type"
    :placeholder="placeholder"
    :required="required"
    :autocomplete="autocomplete"
    :disabled="disabled"
    :size="size"
    class="w-full"
    :ui="{
      base: 'rounded-lg bg-bg text-ink placeholder:text-ink-muted/60',
    }"
  />
</template>
