<script setup lang="ts">
defineProps<{
  settings: Record<string, string>
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-line bg-bg mt-16 sm:mt-24 w-full">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
      <div class="sm:col-span-2 lg:col-span-5">
        <p class="text-xl sm:text-2xl font-semibold text-ink">
          {{ settings.siteTitle || 'Vianney Ndangang' }}
        </p>
        <p class="text-sm text-ink-muted mt-3 max-w-sm leading-relaxed">
          {{ settings.location || 'Douala, Cameroun' }}. Développement d’applications web, d’API REST et d’identités visuelles.
        </p>
      </div>

      <div class="lg:col-span-4 flex flex-col gap-2.5 text-sm">
        <p class="text-xs uppercase tracking-[0.18em] text-gold mb-1">Navigation</p>
        <NuxtLink :to="localePath('/projets')" class="text-ink-muted hover:text-ink transition-colors py-0.5">
          {{ t('nav.projects') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/services')" class="text-ink-muted hover:text-ink transition-colors py-0.5">
          {{ t('nav.services') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/a-propos')" class="text-ink-muted hover:text-ink transition-colors py-0.5">
          {{ t('nav.about') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/contact')" class="text-ink-muted hover:text-ink transition-colors py-0.5">
          {{ t('nav.contact') }}
        </NuxtLink>
      </div>

      <div class="lg:col-span-3 flex flex-col gap-2.5 text-sm">
        <p class="text-xs uppercase tracking-[0.18em] text-gold mb-1">Contact</p>
        <a
          v-if="settings.contactEmail"
          :href="`mailto:${settings.contactEmail}`"
          class="text-ink-muted hover:text-gold transition-colors break-all py-0.5"
        >
          {{ settings.contactEmail }}
        </a>
        <a
          v-if="settings.githubUrl"
          :href="settings.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-ink-muted hover:text-gold transition-colors py-0.5"
        >
          GitHub
        </a>
        <a
          v-if="settings.linkedinUrl"
          :href="settings.linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-ink-muted hover:text-gold transition-colors py-0.5"
        >
          LinkedIn
        </a>
        <NuxtLink
          :to="localePath('/mentions-legales')"
          class="text-ink-muted hover:text-ink transition-colors mt-1 py-0.5"
        >
          {{ t('footer.legal') }}
        </NuxtLink>
      </div>
    </div>
    <div class="border-t border-line">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-muted">
        <p>{{ year }} — {{ t('footer.rights') }}</p>
        <p>{{ settings.location || 'Douala, Cameroun' }}</p>
      </div>
    </div>
  </footer>
</template>
