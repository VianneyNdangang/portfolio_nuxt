<script setup lang="ts">
import type { Experience, SitePhoto, SiteSettingsMap, Skill } from '~~/shared/types'

interface AboutPayload {
  settings: SiteSettingsMap
  experiences: Experience[]
  skills: Skill[]
  photos: SitePhoto[]
}

const localePath = useLocalePath()
useReveal()

const { data } = await useFetch<AboutPayload>('/api/site/about', { key: 'site-about' })

const workExperiences = computed(() => (data.value?.experiences || []).filter((e) => e.kind === 'work'))
const education = computed(() => (data.value?.experiences || []).filter((e) => e.kind === 'education'))
const aboutPhoto = computed(
  () =>
    data.value?.photos?.find((p) => p.slot === 'about') ||
    data.value?.photos?.find((p) => p.isPrimary) ||
    null,
)
const galleryPhotos = computed(() => (data.value?.photos || []).filter((p) => p.slot === 'gallery').slice(0, 4))

useSeoMetaPage({
  title: 'À propos',
  description: 'Parcours de Vianney Ndangang : LMT GROUP Axess, Glotelho ECOMMERCE et formation en génie logiciel à Douala.',
  path: localePath('/a-propos'),
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-12">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div class="lg:col-span-7">
        <p class="text-xs uppercase tracking-[0.22em] text-gold mb-4">À propos</p>
        <h1 class="font-serif text-5xl md:text-6xl leading-[1.06] text-ink">
          Code, données et regard de graphiste.
        </h1>
        <div class="editorial-rule w-20 my-8" />
        <div class="space-y-5 text-ink-muted leading-relaxed max-w-2xl">
          <p>
            Je m’appelle Vianney Ndangang. Je suis basé à Douala et je travaille sur des sites web, des applications métier et des identités visuelles.
          </p>
          <p>
            Ce qui m’intéresse dans un projet, c’est de partir du problème concret : comment la donnée va être stockée, qui a le droit de faire quoi, et comment rendre l’écran évident pour la personne qui l’utilise tous les jours.
          </p>
          <p>
            Quand je conçois une interface, j’avance à la fois en développeur et en graphiste : typographie lisible, hiérarchie claire, contraste correct et aucune décoration inutile.
          </p>
        </div>
      </div>

      <div class="lg:col-span-5 lg:pl-8">
        <SitePortraitFrame
          :photo="aboutPhoto"
          label="Photo de Vianney Ndangang"
          aspect-class="aspect-[4/5]"
        />
      </div>
    </div>

    <!-- Parcours -->
    <section class="mt-24 border-t border-line pt-16 grid grid-cols-1 md:grid-cols-12 gap-12 reveal-section">
      <div class="md:col-span-4">
        <p class="text-xs uppercase tracking-[0.2em] text-gold mb-3">Parcours</p>
        <h2 class="font-serif text-3xl md:text-4xl text-ink">Expériences</h2>
      </div>
      <div class="md:col-span-8 space-y-8">
        <div
          v-for="exp in workExperiences"
          :key="exp.id"
          class="border-b border-line pb-8"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="font-serif text-3xl text-ink">{{ exp.organization }}</h3>
            <span class="text-xs uppercase tracking-[0.16em] text-gold">{{ exp.periodLabel }}</span>
          </div>
          <p class="text-sm text-ink mt-1">{{ exp.roleTitle }}<span v-if="exp.location"> — {{ exp.location }}</span></p>
          <p class="text-sm text-ink-muted leading-relaxed mt-4">{{ exp.summary }}</p>
        </div>
      </div>
    </section>

    <!-- Formation -->
    <section class="mt-16 border-t border-line pt-16 grid grid-cols-1 md:grid-cols-12 gap-12 reveal-section">
      <div class="md:col-span-4">
        <p class="text-xs uppercase tracking-[0.2em] text-gold mb-3">Études</p>
        <h2 class="font-serif text-3xl md:text-4xl text-ink">Formation</h2>
      </div>
      <div class="md:col-span-8 space-y-6">
        <div v-for="edu in education" :key="edu.id" class="border-b border-line pb-6">
          <h3 class="font-serif text-3xl text-ink">{{ edu.roleTitle }}</h3>
          <p class="text-sm text-gold mt-1">{{ edu.organization }}</p>
          <p class="text-sm text-ink-muted leading-relaxed mt-3">{{ edu.summary }}</p>
        </div>
      </div>
    </section>

    <!-- Bandeau photo optionnel -->
    <section v-if="galleryPhotos.length > 0" class="mt-20 border-t border-line pt-16 reveal-section">
      <UiAppCarousel
        :items="galleryPhotos"
        :speed="0.3"
        item-class="basis-1/2 md:basis-1/3 pe-4"
      >
        <template #default="{ item }">
          <div class="photo-frame photo-reveal aspect-[4/5]">
            <img
              :src="`/api/media/${item.filename}`"
              :alt="item.altText"
              :width="item.width"
              :height="item.height"
              loading="lazy"
              class="w-full h-full object-cover object-top"
            />
          </div>
        </template>
      </UiAppCarousel>
    </section>
  </div>
</template>
