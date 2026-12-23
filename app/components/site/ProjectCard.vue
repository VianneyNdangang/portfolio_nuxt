<script setup lang="ts">
import { motion } from 'motion-v'
import type { Project } from '~~/shared/types'

defineProps<{
  project: Project
  index: number
}>()

const localePath = useLocalePath()
</script>

<template>
  <motion.div
    :while-hover="{ y: -4 }"
    :transition="{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }"
    class="h-[360px]"
  >
  <NuxtLink
    :to="localePath(`/projets/${project.slug}`)"
    class="group block h-full focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4"
  >
    <UiAppCard
      class="h-full flex flex-col group-hover:border-obsidian-600"
      body-class="flex-1 flex flex-col gap-4 p-6 md:p-7 overflow-hidden"
    >
      <div
        v-if="project.coverImage"
        class="h-32 w-full shrink-0 overflow-hidden rounded border border-line bg-bg"
      >
        <img
          :src="`/api/media/${project.coverImage.filename}`"
          :alt="project.coverImage.altText"
          :width="project.coverImage.width"
          :height="project.coverImage.height"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div class="flex items-center justify-between gap-3 shrink-0">
        <span class="text-sm font-medium text-gold">
          {{ String(index + 1).padStart(2, '0') }}
        </span>
        <div class="flex items-center gap-2">
          <UiAppBadge>
            {{ project.category === 'dev' ? 'Développement' : 'Graphisme' }}
          </UiAppBadge>
          <span v-if="project.yearLabel" class="text-xs text-ink-muted">
            {{ project.yearLabel }}
          </span>
        </div>
      </div>

      <div class="space-y-2.5 overflow-hidden">
        <h3 class="text-xl md:text-2xl font-semibold leading-snug text-ink group-hover:text-gold transition-colors line-clamp-2">
          {{ project.title }}
        </h3>
        <p class="text-sm text-ink-muted leading-relaxed line-clamp-3">
          {{ project.subtitle }}
        </p>
      </div>

      <div v-if="project.stack.length > 0" class="flex flex-wrap gap-1.5 mt-auto pt-2 overflow-hidden max-h-14">
        <UiAppBadge
          v-for="tech in project.stack"
          :key="tech"
          color="neutral"
          variant="outline"
        >
          {{ tech }}
        </UiAppBadge>
      </div>

      <template #footer>
        <div class="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-gold">
          <span>Lire l’étude</span>
          <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </div>
      </template>
    </UiAppCard>
  </NuxtLink>
  </motion.div>
</template>
