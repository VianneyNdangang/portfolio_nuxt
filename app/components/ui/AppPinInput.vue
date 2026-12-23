<script setup lang="ts">
const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    id?: string
    length?: number
    disabled?: boolean
    otp?: boolean
  }>(),
  {
    id: undefined,
    length: 6,
    disabled: false,
    otp: true,
  },
)

const digits = computed<string[]>({
  get() {
    const clean = (model.value || '').slice(0, props.length)
    return Array.from({ length: props.length }, (_, i) => clean[i] || '')
  },
  set(values) {
    model.value = values.join('').replace(/\D/g, '').slice(0, props.length)
  },
})
</script>

<template>
  <UPinInput
    :id="id"
    v-model="digits"
    :length="length"
    :otp="otp"
    :disabled="disabled"
    type="text"
    placeholder="·"
    size="xl"
    color="primary"
    :ui="{
      root: 'flex items-center justify-center gap-2',
      base: 'w-11 h-12 rounded-lg bg-bg text-ink text-center text-lg font-semibold',
    }"
  />
</template>
