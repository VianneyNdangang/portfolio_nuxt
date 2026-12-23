<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    to?: string
    variant?: 'primary' | 'outline' | 'ghost'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    to: undefined,
    variant: 'primary',
    type: 'button',
    disabled: false,
    loading: false,
    size: 'lg',
  },
)

const uiVariant = computed(() => {
  if (props.variant === 'outline') return 'outline'
  if (props.variant === 'ghost') return 'link'
  return 'solid'
})
</script>

<template>
  <UButton
    :to="to"
    :type="to ? undefined : type"
    :disabled="disabled"
    :loading="loading"
    color="primary"
    :variant="uiVariant"
    :size="size"
    class="rounded-lg"
    :class="
      variant === 'primary'
        ? 'bg-gold text-bg hover:bg-gold-soft px-6 py-3'
        : variant === 'outline'
          ? 'border border-line-gold text-ink hover:border-gold hover:text-gold px-6 py-3 ring-0'
          : 'text-gold hover:text-gold-soft px-0 py-1'
    "
  >
    <slot />
  </UButton>
</template>
