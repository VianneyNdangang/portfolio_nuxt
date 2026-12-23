<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'

defineProps<{
  items: AccordionItem[]
}>()
</script>

<template>
  <UAccordion
    :items="items"
    :ui="{
      item: 'border-b border-line',
      trigger: 'font-serif text-2xl text-ink py-5 cursor-pointer hover:text-gold transition-colors',
      body: 'text-sm text-ink-muted leading-relaxed pb-5',
    }"
  />
</template>
