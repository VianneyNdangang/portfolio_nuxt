<script setup lang="ts">
const localePath = useLocalePath()
useReveal()

const services = [
  {
    number: '01',
    title: 'Sites web et pages de présentation',
    body: 'Conception et mise en ligne de sites rapides, lisibles sur téléphone et faciles à retrouver sur les moteurs de recherche. Rendu côté serveur avec Nuxt, HTML propre et contenus structurés.',
    items: ['Architecture et maquettes', 'Développement Nuxt / TypeScript', 'SEO technique et accessibilité'],
  },
  {
    number: '02',
    title: 'Applications de gestion et API REST',
    body: 'Outils internes pour suivre des dépenses, gérer un stock, centraliser des demandes ou piloter des droits utilisateurs. Du modèle de données MySQL jusqu’aux écrans d’exploitation.',
    items: ['Spécifications et modèle de données', 'API REST (Nitro ou Django REST Framework)', 'Tableaux de bord et rôles'],
  },
  {
    number: '03',
    title: 'Identité visuelle et supports',
    body: 'Travail graphique pensé pour rester cohérent entre le web et les supports imprimés. Logos, affiches, maquettes d’interface et chartes sobres.',
    items: ['Logos et déclinaisons', 'Affiches et visuels de communication', 'Maquettes UI prêtes pour le développement'],
  },
]

const faqs = [
  {
    label: 'Comment se déroule un projet avec moi ?',
    content:
      'On commence par un échange écrit ou un appel pour poser le besoin exact. Je rédige ensuite un périmètre clair avec les livrables et les étapes. Le développement avance par paliers testables jusqu’à la mise en ligne.',
  },
  {
    label: 'Travailles-tu uniquement à Douala ?',
    content:
      'Je suis basé à Douala, au Cameroun, et je travaille aussi à distance avec des clients au Cameroun, en diaspora et ailleurs en francophonie.',
  },
  {
    label: 'Peux-tu reprendre une application existante ?',
    content:
      'Oui, si le code repose sur TypeScript, Vue, Nuxt, React, Python/Django ou MySQL. Je commence par un diagnostic court pour repérer ce qui peut être amélioré proprement.',
  },
  {
    label: 'Comment sont gérés les délais et le budget ?',
    content:
      'Le tarif dépend du périmètre réel, des écrans à produire et des intégrations prévues. Je donne une estimation détaillée avant le démarrage, sans frais cachés.',
  },
]

useSeoMetaPage({
  title: 'Services et FAQ',
  description: 'Sites web, applications de gestion, API REST et identités visuelles par Vianney Ndangang à Douala.',
  path: localePath('/services'),
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.label,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.content,
      },
    })),
  },
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-12">
    <UiAppMotion immediate :y="16" class="max-w-3xl">
      <p class="text-xs uppercase tracking-[0.22em] text-gold mb-4">Prestations</p>
      <h1 class="font-serif text-5xl md:text-6xl leading-[1.05] text-ink">
        Services web et graphisme
      </h1>
      <p class="text-ink-muted leading-relaxed mt-6">
        J’interviens sur la partie technique comme sur l’image. Ça limite les pertes entre la maquette, le modèle de données et la mise en ligne.
      </p>
    </UiAppMotion>

    <div class="mt-16 border-b border-line reveal-section">
      <section
        v-for="service in services"
        :key="service.number"
        class="border-t border-line py-12 grid grid-cols-1 md:grid-cols-12 gap-8"
      >
        <div class="md:col-span-2">
          <span class="font-serif text-3xl text-gold">{{ service.number }}</span>
        </div>
        <div class="md:col-span-6">
          <h2 class="font-serif text-3xl md:text-4xl text-ink">{{ service.title }}</h2>
          <p class="text-ink-muted leading-relaxed mt-4">{{ service.body }}</p>
        </div>
        <div class="md:col-span-4">
          <ul class="space-y-2 text-sm text-ink">
            <li v-for="item in service.items" :key="item" class="border-b border-line pb-2">
              {{ item }}
            </li>
          </ul>
        </div>
      </section>
    </div>

    <section class="mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 reveal-section">
      <div class="lg:col-span-4">
        <p class="text-xs uppercase tracking-[0.2em] text-gold mb-4">Questions fréquentes</p>
        <h2 class="font-serif text-3xl md:text-4xl text-ink">Avant de démarrer</h2>
      </div>
      <div class="lg:col-span-8">
        <UiAppAccordion :items="faqs" />
      </div>
    </section>

    <div class="mt-20 border-t border-line-gold pt-12 flex flex-wrap items-center justify-between gap-6">
      <p class="font-serif text-3xl text-ink">Un besoin précis à discuter ?</p>
      <UiAppButton :to="localePath('/contact')">Me contacter</UiAppButton>
    </div>
  </div>
</template>
