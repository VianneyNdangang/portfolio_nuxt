<script setup lang="ts">
defineProps<{
  settings: Record<string, string>
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-line bg-bg mt-24">
    <div class="max-w-7xl mx-auto px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
      <div class="md:col-span-5">
        <p class="font-serif text-2xl text-ink">{{ settings.siteTitle || 'Vianney Ndangang' }}</p>
        <p class="text-sm text-ink-muted mt-3 max-w-sm leading-relaxed">
          {{ settings.location || 'Douala, Cameroun' }}. Développement d’applications web, d’API REST et d’identités visuelles.
        </p>
      </div>

      <div class="md:col-span-4 flex flex-col gap-2 text-sm">
        <p class="text-xs uppercase tracking-[0.18em] text-gold mb-2">Navigation</p>
        <NuxtLink :to="localePath('/projets')" class="text-ink-muted hover:text-ink transition-colors">
          {{ t('nav.projects') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/services')" class="text-ink-muted hover:text-ink transition-colors">
          {{ t('nav.services') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/a-propos')" class="text-ink-muted hover:text-ink transition-colors">
          {{ t('nav.about') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/contact')" class="text-ink-muted hover:text-ink transition-colors">
          {{ t('nav.contact') }}
        </NuxtLink>
      </div>

      <div class="md:col-span-3 flex flex-col gap-2 text-sm">
        <p class="text-xs uppercase tracking-[0.18em] text-gold mb-2">Contact</p>
        <a
          v-if="settings.contactEmail"
          :href="`mailto:${settings.contactEmail}`"
          class="text-ink-muted hover:text-gold transition-colors break-all"
        >
          {{ settings.contactEmail }}
        </a>
        <a
          v-if="settings.githubUrl"
          :href="settings.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-ink-muted hover:text-gold transition-colors"
        >
          GitHub
        </a>
        <a
          v-if="settings.linkedinUrl"
          :href="settings.linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-ink-muted hover:text-gold transition-colors"
        >
          LinkedIn
        </a>
        <NuxtLink
          :to="localePath('/mentions-legales')"
          class="text-ink-muted hover:text-ink transition-colors mt-2"
        >
          {{ t('footer.legal') }}
        </NuxtLink>
      </div>
    </div>
    <div class="border-t border-line">
      <div class="max-w-7xl mx-auto px-6 md:px-10 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
        <p>{{ year }} — {{ t('footer.rights') }}</p>
        <p>{{ settings.location || 'Douala, Cameroun' }}</p>
      </div>
    </div>
  </footer>
</template>
