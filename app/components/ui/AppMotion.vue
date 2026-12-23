<script setup lang="ts">
import { motion } from 'motion-v'

withDefaults(
  defineProps<{
    delay?: number
    duration?: number
    y?: number
    scale?: number
    immediate?: boolean
  }>(),
  {
    delay: 0,
    duration: 0.6,
    y: 18,
    scale: 1,
    immediate: false,
  },
)
</script>

<template>
  <motion.div
    :initial="{ opacity: 0, y, scale }"
    :animate="immediate ? { opacity: 1, y: 0, scale: 1 } : undefined"
    :while-in-view="immediate ? undefined : { opacity: 1, y: 0, scale: 1 }"
    :in-view-options="{ once: true, amount: 0.12 }"
    :transition="{ duration, delay, ease: [0.22, 1, 0.36, 1] }"
  >
    <slot />
  </motion.div>
</template>
