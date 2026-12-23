<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const { locale } = useI18n()
useHead({
  htmlAttrs: {
    lang: () => locale.value,
    class: 'dark',
  },
})
</script>

<template>
  <MotionConfig reduced-motion="user">
    <NuxtLoadingIndicator color="#C9A24B" :height="2" />
    <UApp>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </MotionConfig>
</template>
