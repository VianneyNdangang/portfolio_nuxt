<script setup lang="ts">
import type { SitePhoto } from '~~/shared/types'

const props = withDefaults(
  defineProps<{
    photo?: SitePhoto | null
    label?: string
    aspectClass?: string
    priority?: boolean
    parallax?: boolean
  }>(),
  {
    photo: null,
    label: 'Portrait de Vianney Ndangang',
    aspectClass: 'aspect-[4/5]',
    priority: false,
    parallax: false,
  },
)

const frameEl = ref<HTMLElement | null>(null)
const offsetY = ref(0)

onMounted(() => {
  if (!props.parallax) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const onScroll = () => {
    if (!frameEl.value) return
    const rect = frameEl.value.getBoundingClientRect()
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height)
    const clamped = Math.max(0, Math.min(1, progress))
    offsetY.value = Math.round((clamped - 0.5) * 14)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
  })
})
</script>

<template>
  <div ref="frameEl" class="photo-frame-wrap relative max-w-md w-full mx-auto md:mx-0">
    <div class="photo-frame-accent" aria-hidden="true" />
    <div
      class="photo-frame photo-reveal w-full"
      :class="[aspectClass, { 'is-visible': priority }]"
      :style="parallax ? { transform: `translate3d(0, ${offsetY}px, 0)` } : undefined"
    >
      <img
        v-if="photo"
        :src="`/api/media/${photo.filename}`"
        :alt="photo.altText || label"
        :width="photo.width || 800"
        :height="photo.height || 1000"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        class="w-full h-full object-cover object-top"
      />
      <div
        v-else
        class="w-full h-full flex flex-col justify-between p-6 md:p-8 bg-surface-raised"
        role="img"
        :aria-label="label"
      >
        <div class="flex justify-between items-center text-[11px] uppercase tracking-[0.2em] text-gold/80">
          <span>Portrait</span>
          <span>Douala</span>
        </div>
        <div class="border-t border-line-gold pt-4">
          <p class="font-serif text-xl text-ink/90">Vianney Ndangang</p>
          <p class="text-xs text-ink-muted mt-1">Emplacement photo à renseigner dans l’administration</p>
        </div>
      </div>
    </div>
  </div>
</template>
