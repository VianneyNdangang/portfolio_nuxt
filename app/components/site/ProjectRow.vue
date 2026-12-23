<script setup lang="ts">
import type { Project } from '~~/shared/types'

defineProps<{
  project: Project
  index: number
}>()

const localePath = useLocalePath()
</script>

<template>
  <article class="border-t border-line py-9 md:py-12 group">
    <NuxtLink
      :to="localePath(`/projets/${project.slug}`)"
      class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
    >
      <div class="md:col-span-2 flex md:flex-col justify-between gap-2 text-xs text-ink-muted">
        <span class="font-serif text-lg text-gold">{{ String(index + 1).padStart(2, '0') }}</span>
        <span class="uppercase tracking-[0.16em]">
          {{ project.category === 'dev' ? 'Développement' : 'Graphisme' }}
        </span>
      </div>

      <div class="md:col-span-6">
        <h3 class="font-serif text-3xl md:text-4xl text-ink group-hover:text-gold transition-colors">
          {{ project.title }}
        </h3>
        <p class="text-ink-muted mt-3 leading-relaxed max-w-xl">
          {{ project.subtitle }}
        </p>
      </div>

      <div class="md:col-span-4 flex flex-col md:items-end justify-between gap-4">
        <div class="flex flex-wrap md:justify-end gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span v-for="tech in project.stack" :key="tech">{{ tech }}</span>
        </div>
        <span class="text-xs uppercase tracking-[0.18em] text-gold group-hover:translate-x-1 transition-transform inline-block">
          Lire l’étude →
        </span>
      </div>
    </NuxtLink>
  </article>
</template>
