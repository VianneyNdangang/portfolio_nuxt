<script setup lang="ts" generic="T">
const props = withDefaults(
  defineProps<{
    items: T[]
    speed?: number
    direction?: 'forward' | 'backward'
    arrows?: boolean
    dots?: boolean
    loop?: boolean
    fullBleed?: boolean
    itemClass?: string
  }>(),
  {
    speed: 0.35,
    direction: 'forward',
    arrows: false,
    dots: true,
    loop: true,
    fullBleed: true,
    itemClass: 'basis-[85%] sm:basis-[60%] md:basis-[46%] lg:basis-[36%] pe-6',
  },
)

const prefersReduced = ref(false)
onMounted(() => {
  prefersReduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

const autoScroll = computed(() =>
  prefersReduced.value
    ? false
    : {
        speed: props.speed,
        direction: props.direction,
        startDelay: 800,
        stopOnMouseEnter: true,
        stopOnInteraction: false,
      },
)
</script>

<template>
  <div :class="fullBleed ? 'carousel-full-bleed' : 'w-full'">
    <UCarousel
      v-slot="{ item, index }"
      :items="items"
      :loop="loop"
      :arrows="arrows"
      :dots="dots"
      :auto-scroll="autoScroll"
      class="carousel-edge-fade px-4 sm:px-8"
      :ui="{
        item: itemClass,
        dots: 'mt-8',
        prev: 'rounded-full bg-surface border border-line-gold text-gold hover:bg-surface-raised start-6 sm:start-10 z-10',
        next: 'rounded-full bg-surface border border-line-gold text-gold hover:bg-surface-raised end-6 sm:end-10 z-10',
      }"
    >
      <slot :item="item" :index="index" />
    </UCarousel>
  </div>
</template>
