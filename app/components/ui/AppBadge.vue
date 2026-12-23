<script setup lang="ts">
withDefaults(
  defineProps<{
    color?: 'primary' | 'neutral' | 'error'
    variant?: 'solid' | 'subtle' | 'outline'
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    color: 'primary',
    variant: 'subtle',
    size: 'sm',
  },
)
</script>

<template>
  <UBadge
    :color="color"
    :variant="variant"
    :size="size"
    class="rounded-full uppercase tracking-[0.14em]"
  >
    <slot />
  </UBadge>
</template>
