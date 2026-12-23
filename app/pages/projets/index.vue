<script setup lang="ts">
import type { Project, ProjectCategory } from '~~/shared/types'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
useReveal()

const activeCategory = ref<'all' | ProjectCategory>(
  route.query.categorie === 'dev' || route.query.categorie === 'graphisme'
    ? route.query.categorie
    : 'all',
)

const { data } = await useFetch<{ projects: Project[] }>('/api/projects', {
  key: 'public-projects',
})

const filteredProjects = computed(() => {
  const list = data.value?.projects || []
  if (activeCategory.value === 'all') return list
  return list.filter((p) => p.category === activeCategory.value)
})

const filters = computed(() => [
  { key: 'all' as const, label: t('projects.all') },
  { key: 'dev' as const, label: t('projects.dev') },
  { key: 'graphisme' as const, label: t('projects.graphisme') },
])

useSeoMetaPage({
  title: 'Projets',
  description: 'Études de cas en développement web fullstack, API REST, applications de gestion et graphisme.',
  path: localePath('/projets'),
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: '/' },
      { '@type': 'ListItem', position: 2, name: 'Projets', item: '/projets' },
    ],
  },
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-12">
    <UiAppMotion immediate :y="16" class="max-w-3xl">
      <p class="text-xs uppercase tracking-[0.22em] text-gold mb-4">Catalogue</p>
      <h1 class="font-serif text-5xl md:text-6xl text-ink">{{ t('projects.title') }}</h1>
      <p class="text-ink-muted leading-relaxed mt-5">
        Applications de gestion, spécifications techniques, API REST et supports visuels. Chaque fiche explique le besoin de départ, mon rôle et les choix retenus.
      </p>
    </UiAppMotion>

    <div class="flex flex-wrap gap-3 mt-12 mb-6" role="tablist" aria-label="Filtrer les projets">
      <UiAppButton
        v-for="filter in filters"
        :key="filter.key"
        role="tab"
        :aria-selected="activeCategory === filter.key"
        :variant="activeCategory === filter.key ? 'primary' : 'outline'"
        size="sm"
        class="px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
        @click="activeCategory = filter.key"
      >
        {{ filter.label }}
      </UiAppButton>
    </div>

    <div v-if="filteredProjects.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 reveal-section">
      <SiteProjectCard
        v-for="(project, idx) in filteredProjects"
        :key="project.id"
        :project="project"
        :index="idx"
      />
    </div>
    <p v-else class="text-ink-muted border-t border-line pt-10">
      {{ t('projects.empty') }}
    </p>
  </div>
</template>
