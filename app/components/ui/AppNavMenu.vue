<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

withDefaults(
  defineProps<{
    items: NavigationMenuItem[] | NavigationMenuItem[][]
    orientation?: 'horizontal' | 'vertical'
    variant?: 'link' | 'pill'
    highlight?: boolean
    ariaLabel?: string
  }>(),
  {
    orientation: 'horizontal',
    variant: 'link',
    highlight: false,
    ariaLabel: undefined,
  },
)
</script>

<template>
  <UNavigationMenu
    :items="items"
    :orientation="orientation"
    color="primary"
    :variant="variant"
    :highlight="highlight"
    highlight-color="primary"
    :aria-label="ariaLabel"
  />
</template>
