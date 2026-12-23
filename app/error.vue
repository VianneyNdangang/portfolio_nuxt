<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error.statusCode === 404)
const isDbDown = computed(() => props.error.statusCode === 503)

const heading = computed(() => {
  if (isNotFound.value) return 'Cette page n’est plus là.'
  if (isDbDown.value) return 'Le site reprend son souffle.'
  return 'Quelque chose a coincé.'
})

const copy = computed(() => {
  if (isNotFound.value) {
    return 'L’adresse demandée n’existe pas ou a changé de place. Tu peux revenir à l’accueil ou parcourir les projets.'
  }
  if (isDbDown.value) {
    return 'La base de données est momentanément inaccessible. Réessaie dans quelques instants.'
  }
  return 'Une erreur inattendue est survenue. Si le problème persiste, écris-moi depuis la page de contact.'
})

function backHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <UApp>
    <div class="min-h-screen bg-bg text-ink flex items-center justify-center px-6 py-20">
      <UiAppCard gold class="max-w-xl w-full p-2 md:p-6">
        <p class="text-xs uppercase tracking-[0.2em] text-gold mb-6">
          Erreur {{ error.statusCode || 500 }}
        </p>
        <h1 class="font-serif text-4xl md:text-5xl leading-tight text-ink mb-6">
          {{ heading }}
        </h1>
        <p class="text-ink-muted leading-relaxed mb-10">
          {{ copy }}
        </p>
        <div class="flex flex-wrap gap-4">
          <UiAppButton @click="backHome">
            Retour à l’accueil
          </UiAppButton>
          <UiAppButton to="/projets" variant="outline">
            Voir les projets
          </UiAppButton>
        </div>
      </UiAppCard>
    </div>
  </UApp>
</template>
