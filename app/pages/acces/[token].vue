<script setup lang="ts">
import type { PrivateLinkPayload } from '~~/shared/types'

interface AccessResponse {
  access: {
    label: string
    projectTitle: string | null
    expiresAt: string
    payload: PrivateLinkPayload
  }
}

const route = useRoute()
const token = computed(() => String(route.params.token || ''))

useHead({
  title: 'Accès privé',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const { data, error } = await useFetch<AccessResponse>(() => `/api/access/${token.value}`, {
  key: () => `access-${token.value}`,
})
</script>

<template>
  <div class="max-w-2xl mx-auto px-6 py-20">
    <div class="border border-line-gold bg-surface p-8 md:p-12">
      <p class="text-xs uppercase tracking-[0.2em] text-gold mb-4">Accès privé</p>

      <div v-if="error || !data?.access" class="space-y-4">
        <h1 class="font-serif text-4xl text-ink">Lien invalide ou expiré</h1>
        <p class="text-sm text-ink-muted leading-relaxed">
          Ce lien n’est plus actif ou a atteint sa limite de consultations. Si tu as besoin d’un nouvel accès, écris-moi directement.
        </p>
        <UiAppButton to="/contact" variant="outline" class="mt-4">Aller au contact</UiAppButton>
      </div>

      <div v-else class="space-y-6">
        <h1 class="font-serif text-4xl text-ink">{{ data.access.label }}</h1>
        <p v-if="data.access.projectTitle" class="text-sm text-gold">
          Projet : {{ data.access.projectTitle }}
        </p>
        <p class="text-xs text-ink-muted">
          Valable jusqu’au {{ new Date(data.access.expiresAt).toLocaleDateString('fr-FR') }}
        </p>

        <div class="border-t border-line pt-6 space-y-4 text-sm">
          <div v-if="data.access.payload.demoUrl">
            <p class="text-xs uppercase tracking-[0.16em] text-ink-muted mb-1">Lien de démonstration</p>
            <a
              :href="data.access.payload.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-gold hover:text-gold-soft break-all"
            >
              {{ data.access.payload.demoUrl }}
            </a>
          </div>
          <div v-if="data.access.payload.username">
            <p class="text-xs uppercase tracking-[0.16em] text-ink-muted mb-1">Identifiant</p>
            <code class="block bg-bg border border-line px-4 py-2 text-ink select-all">
              {{ data.access.payload.username }}
            </code>
          </div>
          <div v-if="data.access.payload.password">
            <p class="text-xs uppercase tracking-[0.16em] text-ink-muted mb-1">Mot de passe</p>
            <code class="block bg-bg border border-line px-4 py-2 text-ink select-all">
              {{ data.access.payload.password }}
            </code>
          </div>
          <div v-if="data.access.payload.notes">
            <p class="text-xs uppercase tracking-[0.16em] text-ink-muted mb-1">Notes</p>
            <p class="text-ink-muted whitespace-pre-line">{{ data.access.payload.notes }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
