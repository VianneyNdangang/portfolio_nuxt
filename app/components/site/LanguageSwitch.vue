<script setup lang="ts">
const { locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const nextLocale = computed(() => (locale.value === 'fr' ? 'en' : 'fr'))
const currentLabel = computed(() => (locale.value === 'fr' ? 'FR' : 'EN'))
const ariaLabel = computed(() =>
  locale.value === 'fr' ? 'Passer le site en anglais' : 'Switch site to French',
)
</script>

<template>
  <UButton
    :to="switchLocalePath(nextLocale)"
    variant="outline"
    color="neutral"
    size="sm"
    :aria-label="ariaLabel"
    class="rounded-lg border border-line bg-surface hover:border-line-gold px-2.5 py-1.5 gap-2 text-xs font-medium text-ink"
  >
    <!-- Drapeau France -->
    <svg
      v-if="locale === 'fr'"
      viewBox="0 0 24 16"
      class="w-4 h-3 rounded-[2px] shrink-0"
      aria-hidden="true"
    >
      <rect width="8" height="16" x="0" fill="#1D4ED8" />
      <rect width="8" height="16" x="8" fill="#F8FAFC" />
      <rect width="8" height="16" x="16" fill="#DC2626" />
    </svg>
    <!-- Drapeau Royaume-Uni -->
    <svg
      v-else
      viewBox="0 0 24 16"
      class="w-4 h-3 rounded-[2px] shrink-0"
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#1E3A8A" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#F8FAFC" stroke-width="3" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#DC2626" stroke-width="1.4" />
      <path d="M12 0 V16 M0 8 H24" stroke="#F8FAFC" stroke-width="4.5" />
      <path d="M12 0 V16 M0 8 H24" stroke="#DC2626" stroke-width="2.4" />
    </svg>
    <span>{{ currentLabel }}</span>
  </UButton>
</template>
