<script setup lang="ts">
import type { SiteSettingsMap } from '~~/shared/types'

const localePath = useLocalePath()
const { data } = await useFetch<{ settings: SiteSettingsMap }>('/api/site/settings', {
  key: 'legal-settings',
})
const settings = computed(() => data.value?.settings)

useSeoMetaPage({
  title: 'Mentions légales',
  description: 'Mentions légales, hébergement et politique de confidentialité du site de Vianney Ndangang.',
  path: localePath('/mentions-legales'),
})
</script>

<template>
  <div class="max-w-3xl mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-16 space-y-10">
    <header class="border-b border-line pb-8">
      <p class="text-xs uppercase tracking-[0.22em] text-gold mb-4">Informations légales</p>
      <h1 class="font-serif text-4xl md:text-5xl text-ink">Mentions légales</h1>
    </header>

    <section class="space-y-3 text-sm text-ink-muted leading-relaxed">
      <h2 class="font-serif text-2xl text-ink">Éditeur</h2>
      <p>{{ settings?.legalName || 'Vianney Ndangang' }}, {{ settings?.legalAddress || 'Douala, Cameroun' }}.</p>
      <p v-if="settings?.contactEmail">Contact : {{ settings.contactEmail }}</p>
    </section>

    <section class="space-y-3 text-sm text-ink-muted leading-relaxed">
      <h2 class="font-serif text-2xl text-ink">Hébergement</h2>
      <p>{{ settings?.hostingProvider || 'À renseigner dans les paramètres d’administration.' }}</p>
    </section>

    <section class="space-y-3 text-sm text-ink-muted leading-relaxed">
      <h2 class="font-serif text-2xl text-ink">Données personnelles et mesures d’audience</h2>
      <p>
        Ce site n’utilise aucun cookie publicitaire ni outil d’analyse tiers. Les visites sont comptabilisées en interne à partir d’un identifiant quotidien chiffré qui ne permet pas de retrouver l’adresse IP d’origine.
      </p>
      <p>
        Les informations envoyées via les formulaires de contact, de commentaire ou de témoignage servent uniquement à te répondre ou à afficher ton retour après modération. L’adresse e-mail liée à un commentaire n’est jamais publiée.
      </p>
    </section>
  </div>
</template>
