<script setup lang="ts">
import type { Project, PublicComment } from '~~/shared/types'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const slug = computed(() => String(route.params.slug || ''))
useReveal()

const { data, error } = await useFetch<{ project: Project; comments: PublicComment[] }>(
  () => `/api/projects/${slug.value}`,
  { key: () => `project-${slug.value}` },
)

if (error.value || !data.value?.project) {
  throw createError({
    statusCode: error.value?.statusCode === 503 ? 503 : 404,
    statusMessage: 'Projet introuvable',
  })
}

const project = computed(() => data.value!.project)
const comments = computed(() => data.value?.comments || [])

useSeoMetaPage({
  title: project.value.title,
  description: project.value.subtitle,
  path: localePath(`/projets/${project.value.slug}`),
  image: project.value.coverImage ? `/api/media/${project.value.coverImage.filename}` : undefined,
  type: 'article',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.value.title,
      description: project.value.subtitle,
      author: {
        '@type': 'Person',
        name: 'Vianney Ndangang',
      },
      keywords: project.value.stack.join(', '),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: '/' },
        { '@type': 'ListItem', position: 2, name: 'Projets', item: '/projets' },
        { '@type': 'ListItem', position: 3, name: project.value.title, item: `/projets/${project.value.slug}` },
      ],
    },
  ],
})
</script>

<template>
  <article class="max-w-6xl mx-auto px-6 md:px-10 pt-14 md:pt-20 pb-16">
    <UiAppButton :to="localePath('/projets')" variant="ghost" class="text-xs uppercase tracking-[0.18em] mb-10">
      ← Retour aux projets
    </UiAppButton>

    <header class="border-b border-line pb-12">
      <div class="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.18em] text-gold mb-4">
        <UiAppBadge>
          {{ project.category === 'dev' ? 'Développement' : 'Graphisme' }}
        </UiAppBadge>
        <span v-if="project.yearLabel" class="text-ink-muted">{{ project.yearLabel }}</span>
      </div>
      <h1 class="font-serif text-4xl md:text-6xl leading-[1.06] text-ink max-w-4xl">
        {{ project.title }}
      </h1>
      <p class="text-lg text-ink-muted leading-relaxed mt-5 max-w-2xl">
        {{ project.subtitle }}
      </p>

      <div class="flex flex-wrap gap-2 mt-8">
        <UiAppBadge
          v-for="tech in project.stack"
          :key="tech"
          color="neutral"
          variant="outline"
          size="md"
        >
          {{ tech }}
        </UiAppBadge>
      </div>

      <div v-if="project.demoUrl || project.repoUrl" class="flex flex-wrap gap-4 mt-8">
        <UiAppButton v-if="project.demoUrl" :to="project.demoUrl" target="_blank" rel="noopener noreferrer">
          Voir la démonstration
        </UiAppButton>
        <UiAppButton
          v-if="project.repoUrl"
          :to="project.repoUrl"
          variant="outline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Code source
        </UiAppButton>
      </div>
    </header>

    <section v-if="project.images && project.images.length > 0" class="my-14">
      <UiAppCarousel
        v-if="project.images.length > 1"
        :items="project.images"
        arrows
        :speed="0.3"
        item-class="basis-full md:basis-4/5 pe-6"
      >
        <template #default="{ item }">
          <figure class="photo-frame bg-surface">
            <img
              :src="`/api/media/${item.filename}`"
              :alt="item.altText"
              :width="item.width"
              :height="item.height"
              loading="lazy"
              class="w-full h-auto object-cover"
            />
            <figcaption v-if="item.caption" class="px-4 py-3 text-xs text-ink-muted border-t border-line">
              {{ item.caption }}
            </figcaption>
          </figure>
        </template>
      </UiAppCarousel>
      <figure v-else-if="project.images[0]" class="photo-frame bg-surface">
        <img
          :src="`/api/media/${project.images[0].filename}`"
          :alt="project.images[0].altText"
          :width="project.images[0].width"
          :height="project.images[0].height"
          loading="lazy"
          class="w-full h-auto object-cover"
        />
        <figcaption
          v-if="project.images[0].caption"
          class="px-4 py-3 text-xs text-ink-muted border-t border-line"
        >
          {{ project.images[0].caption }}
        </figcaption>
      </figure>
    </section>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-12 mt-14">
      <div class="md:col-span-4 space-y-8">
        <div class="border-t border-line-gold pt-5">
          <h2 class="text-xs uppercase tracking-[0.18em] text-gold mb-3">
            {{ t('projects.caseContext') }}
          </h2>
          <p class="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
            {{ project.contextText }}
          </p>
        </div>

        <div class="border-t border-line-gold pt-5">
          <h2 class="text-xs uppercase tracking-[0.18em] text-gold mb-3">
            {{ t('projects.caseRole') }}
          </h2>
          <p class="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
            {{ project.roleText }}
          </p>
        </div>
      </div>

      <div class="md:col-span-8 space-y-10">
        <section>
          <h2 class="font-serif text-3xl text-ink mb-4">{{ t('projects.caseDetails') }}</h2>
          <p class="text-ink-muted leading-relaxed whitespace-pre-line">
            {{ project.description }}
          </p>
        </section>

        <UiAppCard gold>
          <h2 class="text-xs uppercase tracking-[0.18em] text-gold mb-3">
            {{ t('projects.caseResult') }}
          </h2>
          <p class="text-ink leading-relaxed whitespace-pre-line">
            {{ project.resultText }}
          </p>
        </UiAppCard>
      </div>
    </div>

    <SiteCommentSection :slug="project.slug" :comments="comments" />
  </article>
</template>
