<script setup lang="ts">
import type { SiteSettingsMap } from '~~/shared/types'

const localePath = useLocalePath()
const { data } = await useFetch<{ settings: SiteSettingsMap }>('/api/site/settings', {
  key: 'contact-settings',
})
const settings = computed(() => data.value?.settings)

useSeoMetaPage({
  title: 'Contact',
  description: 'Écris à Vianney Ndangang pour un site web, une application de gestion ou une identité visuelle à Douala.',
  path: localePath('/contact'),
})
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-16">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-14">
      <div class="lg:col-span-5">
        <p class="text-xs uppercase tracking-[0.22em] text-gold mb-4">Contact</p>
        <h1 class="font-serif text-5xl md:text-6xl leading-[1.05] text-ink">
          Parlons de ton projet.
        </h1>
        <div class="editorial-rule w-20 my-8" />
        <p class="text-ink-muted leading-relaxed">
          Décris ce que tu veux construire ou améliorer. Quelques lignes suffisent pour lancer un premier échange concret.
        </p>

        <dl class="mt-10 space-y-5 text-sm">
          <div>
            <dt class="text-xs uppercase tracking-[0.16em] text-gold">Localisation</dt>
            <dd class="text-ink mt-1">{{ settings?.location || 'Douala, Cameroun' }}</dd>
          </div>
          <div v-if="settings?.contactEmail">
            <dt class="text-xs uppercase tracking-[0.16em] text-gold">E-mail</dt>
            <dd class="mt-1">
              <a :href="`mailto:${settings.contactEmail}`" class="text-ink hover:text-gold transition-colors">
                {{ settings.contactEmail }}
              </a>
            </dd>
          </div>
          <div v-if="settings?.contactPhone">
            <dt class="text-xs uppercase tracking-[0.16em] text-gold">Téléphone</dt>
            <dd class="text-ink mt-1">{{ settings.contactPhone }}</dd>
          </div>
        </dl>
      </div>

      <div class="lg:col-span-7 space-y-12">
        <div class="rounded-md bg-surface border border-line p-6 md:p-10">
          <SiteContactForm />
        </div>
        <SiteTestimonialForm />
      </div>
    </div>
  </div>
</template>
