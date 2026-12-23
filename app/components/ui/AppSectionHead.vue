<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="max-w-2xl">
    <p v-if="eyebrow" class="text-xs uppercase tracking-[0.2em] text-gold mb-4">
      {{ eyebrow }}
    </p>
    <h2 class="font-serif text-3xl md:text-5xl leading-[1.08] text-ink">
      {{ title }}
    </h2>
    <p v-if="description" class="text-ink-muted leading-relaxed mt-4">
      {{ description }}
    </p>
  </div>
</template>
