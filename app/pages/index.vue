<script setup lang="ts">
import type { Project, SitePhoto, SiteSettingsMap, Skill, Testimonial } from '~~/shared/types'

interface HomePayload {
  settings: SiteSettingsMap
  skills: Skill[]
  projects: Project[]
  testimonials: Testimonial[]
  photos: SitePhoto[]
}

const { t } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()
useReveal()

const reviewModalOpen = ref(false)

const { data } = await useFetch<HomePayload>('/api/site/home', {
  key: 'site-home',
})

const settings = computed(() => data.value?.settings)
const skills = computed(() => data.value?.skills || [])
const devSkills = computed(() => skills.value.filter((s) => s.category === 'dev' || s.category === 'conception'))
const designSkills = computed(() => skills.value.filter((s) => s.category === 'graphisme'))
const featuredProjects = computed(() => data.value?.projects || [])
const testimonials = computed(() => data.value?.testimonials || [])
// Répète les témoignages si peu nombreux pour garantir une boucle continue fluide dans Embla.
const loopedTestimonials = computed(() => {
  const list = testimonials.value
  if (list.length === 0) return []
  const minItems = 8
  const repeated: Testimonial[] = []
  while (repeated.length < minItems) {
    repeated.push(...list)
  }
  return repeated
})
const primaryPhoto = computed(
  () =>
    data.value?.photos?.find((p) => p.isPrimary) ||
    data.value?.photos?.find((p) => p.slot === 'hero') ||
    null,
)

const siteUrl = (config.public.siteUrl || 'https://vianneyndangang.pro').replace(/\/$/, '')
const heroImage = computed(() =>
  primaryPhoto.value ? `${siteUrl}/api/media/${primaryPhoto.value.filename}` : `${siteUrl}/og-default.svg`,
)

useSeoMetaPage({
  title: 'Développeur web fullstack et graphiste à Douala',
  description:
    'Je conçois des sites web, des applications de gestion, des API REST et des identités visuelles à Douala (Cameroun).',
  path: localePath('/'),
  image: heroImage.value,
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Vianney Ndangang',
      jobTitle: 'Développeur web fullstack et graphiste',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Douala',
        addressCountry: 'CM',
      },
      url: siteUrl,
      image: heroImage.value,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'Vianney Ndangang — Développement web et graphisme',
      areaServed: ['Douala', 'Cameroun', 'Francophonie'],
      url: siteUrl,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Vianney Ndangang',
      url: siteUrl,
    },
  ],
})
</script>

<template>
  <div>
    <!-- Hero avec image en arrière-plan -->
    <section class="relative overflow-hidden min-h-[78vh] md:min-h-[68vh] flex items-end md:items-center">
      <div
        v-if="primaryPhoto"
        class="pointer-events-none absolute inset-y-0 right-0 z-0 w-full md:w-[58%] lg:w-[46%]"
        aria-hidden="true"
      >
        <img
          :src="`/api/media/${primaryPhoto.filename}`"
          :alt="primaryPhoto.altText || 'Portrait de Vianney Ndangang à Douala'"
          :width="primaryPhoto.width || 1164"
          :height="primaryPhoto.height || 1351"
          loading="eager"
          fetchpriority="high"
          class="w-full h-full object-cover object-top opacity-80 md:opacity-70"
        />
        <div class="hidden md:block absolute inset-0 bg-gradient-to-r from-bg via-bg/55 to-bg/20" />
        <div class="absolute inset-0 bg-gradient-to-t from-bg via-bg/65 md:via-transparent to-transparent" />
      </div>

      <div class="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-64 pb-12 sm:pt-72 md:py-28">
        <UiAppMotion immediate :y="22" :duration="0.7" class="max-w-2xl">
          <p class="text-xs uppercase tracking-[0.22em] text-gold mb-6">
            {{ settings?.location || t('hero.eyebrow') }}
          </p>
          <h1 class="text-4xl md:text-6xl xl:text-7xl leading-[1.06] text-ink font-semibold">
            {{ t('hero.title') }}
          </h1>
          <div class="editorial-rule w-20 my-8" />
          <p class="text-base md:text-lg text-ink-muted leading-relaxed max-w-xl">
            {{ t('hero.lead') }}
          </p>
          <div class="flex flex-wrap items-center gap-4 mt-10">
            <UiAppButton :to="localePath('/projets')">
              {{ t('hero.primaryCta') }}
            </UiAppButton>
            <UiAppButton :to="localePath('/contact')" variant="outline">
              {{ t('hero.secondaryCta') }}
            </UiAppButton>
          </div>
          <p v-if="settings?.availabilityNote" class="text-xs text-ink-muted mt-8">
            {{ settings.availabilityNote }}
          </p>
        </UiAppMotion>
      </div>
    </section>

    <!-- Compétences en deux blocs -->
    <section class="bg-transparent">
      <UiAppMotion class="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <UiAppSectionHead
          eyebrow="Savoir-faire"
          :title="t('sections.skillsTitle')"
        />

        <div class="grid grid-cols-1 md:grid-cols-12 gap-12 mt-14">
          <div class="md:col-span-7 border-t border-line-gold pt-8">
            <h3 class="font-serif text-3xl text-ink mb-6">{{ t('sections.devBlock') }}</h3>
            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm text-ink-muted">
              <li
                v-for="skill in devSkills"
                :key="skill.id"
                class="flex items-baseline justify-between border-b border-line pb-2"
              >
                <span class="text-ink">{{ skill.name }}</span>
                <span v-if="skill.level" class="text-xs text-gold">{{ skill.level }}</span>
              </li>
            </ul>
          </div>

          <div class="md:col-span-5 border-t border-line-gold pt-8">
            <h3 class="font-serif text-3xl text-ink mb-6">{{ t('sections.designBlock') }}</h3>
            <ul class="space-y-3 text-sm text-ink-muted">
              <li
                v-for="skill in designSkills"
                :key="skill.id"
                class="flex items-baseline justify-between border-b border-line pb-2"
              >
                <span class="text-ink">{{ skill.name }}</span>
                <span v-if="skill.level" class="text-xs text-gold">{{ skill.level }}</span>
              </li>
            </ul>
            <p class="text-xs text-ink-muted mt-6 leading-relaxed">
              Une interface lisible et une identité visuelle cohérente évitent d’avoir à tout reprendre après la mise en ligne.
            </p>
          </div>
        </div>
      </UiAppMotion>
    </section>

    <!-- Projets en vedette -->
    <section class="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <UiAppMotion>
      <div class="flex flex-wrap items-end justify-between gap-6 mb-10">
        <UiAppSectionHead
          eyebrow="Réalisations"
          :title="t('sections.featuredTitle')"
        />
        <UiAppButton :to="localePath('/projets')" variant="ghost">
          {{ t('sections.viewAll') }} →
        </UiAppButton>
      </div>

      <UiAppCarousel
        v-if="featuredProjects.length > 0"
        :items="featuredProjects"
        arrows
        :speed="0.35"
        item-class="basis-[85%] sm:basis-[60%] md:basis-[46%] lg:basis-[36%] pe-6"
      >
        <template #default="{ item, index }">
          <SiteProjectCard :project="item" :index="index" />
        </template>
      </UiAppCarousel>
      <p v-else class="text-ink-muted border-t border-line pt-8">
        {{ t('projects.empty') }}
      </p>
      </UiAppMotion>
    </section>

    <!-- Témoignages et dépôt d'avis -->
    <section class="border-t border-line bg-surface/35">
      <UiAppMotion class="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-24">
        <div class="flex flex-wrap items-end justify-between gap-6">
          <UiAppSectionHead
            eyebrow="Témoignages"
            :title="t('sections.testimonialsTitle')"
          />
          <UiAppButton variant="outline" @click="reviewModalOpen = true">
            Laisser un avis
          </UiAppButton>
        </div>

        <div v-if="testimonials.length > 0" class="mt-12 space-y-6">
          <UiAppCarousel
            :items="loopedTestimonials"
            direction="forward"
            :speed="0.32"
            :dots="false"
            loop
            item-class="basis-[85%] sm:basis-[56%] md:basis-[40%] lg:basis-[30%] pe-6"
          >
            <template #default="{ item }">
              <UiAppCard
                class="h-[210px] w-full flex flex-col"
                body-class="h-full flex flex-col justify-between gap-4 p-6 overflow-hidden"
              >
                <p class="text-sm leading-relaxed text-ink line-clamp-4">
                  « {{ item.body }} »
                </p>
                <div class="text-xs text-ink-muted flex items-center gap-2 pt-3 border-t border-line shrink-0">
                  <span class="text-ink font-medium truncate">{{ item.authorName }}</span>
                  <span v-if="item.authorRole" class="truncate">— {{ item.authorRole }}</span>
                  <span class="text-gold ml-auto shrink-0">{{ item.rating }}/5</span>
                </div>
              </UiAppCard>
            </template>
          </UiAppCarousel>

          <UiAppCarousel
            :items="loopedTestimonials"
            direction="backward"
            :speed="0.32"
            :dots="false"
            loop
            item-class="basis-[85%] sm:basis-[56%] md:basis-[40%] lg:basis-[30%] pe-6"
          >
            <template #default="{ item }">
              <UiAppCard
                class="h-[210px] w-full flex flex-col"
                body-class="h-full flex flex-col justify-between gap-4 p-6 overflow-hidden"
              >
                <p class="text-sm leading-relaxed text-ink line-clamp-4">
                  « {{ item.body }} »
                </p>
                <div class="text-xs text-ink-muted flex items-center gap-2 pt-3 border-t border-line shrink-0">
                  <span class="text-ink font-medium truncate">{{ item.authorName }}</span>
                  <span v-if="item.authorRole" class="truncate">— {{ item.authorRole }}</span>
                  <span class="text-gold ml-auto shrink-0">{{ item.rating }}/5</span>
                </div>
              </UiAppCard>
            </template>
          </UiAppCarousel>
        </div>
        <p v-else class="mt-8 text-sm text-ink-muted border-l border-line-gold pl-4 max-w-xl">
          On a collaboré sur un projet web ou graphique ? Tu peux partager ton retour ci-dessus. Il sera affiché après relecture.
        </p>

        <UModal
          v-model:open="reviewModalOpen"
          title="Laisser un avis"
          description="Ton retour est relu avant d’être affiché sur le site."
        >
          <template #body>
            <SiteTestimonialForm @submitted="reviewModalOpen = false" />
          </template>
        </UModal>
      </UiAppMotion>
    </section>

    <!-- Appel à l'action et contact -->
    <section class="max-w-7xl mx-auto px-6 md:px-10 pt-20 pb-8">
      <UiAppMotion>
      <div class="rounded-md border border-line bg-surface p-8 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div class="lg:col-span-5">
          <p class="text-xs uppercase tracking-[0.2em] text-gold mb-4">Contact</p>
          <h2 class="font-serif text-3xl md:text-5xl leading-tight text-ink">
            {{ t('sections.ctaTitle') }}
          </h2>
          <p class="text-ink-muted leading-relaxed mt-5">
            {{ t('sections.ctaText') }}
          </p>
          <div class="mt-8 space-y-2 text-sm text-ink-muted">
            <p v-if="settings?.contactEmail">
              E-mail :
              <a :href="`mailto:${settings.contactEmail}`" class="text-gold hover:text-gold-soft">
                {{ settings.contactEmail }}
              </a>
            </p>
            <p v-if="settings?.contactPhone">Téléphone : {{ settings.contactPhone }}</p>
            <p>Basé à {{ settings?.location || 'Douala, Cameroun' }}</p>
          </div>
        </div>
        <div class="lg:col-span-7">
          <SiteContactForm />
        </div>
      </div>
      </UiAppMotion>
    </section>
  </div>
</template>
