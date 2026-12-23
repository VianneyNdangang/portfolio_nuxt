<script setup lang="ts">
import type { ModerationStatus, Testimonial } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Témoignages (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()
const testimonials = ref<Testimonial[]>([])

async function load() {
  const res = await adminFetch<{ testimonials: Testimonial[] }>('/api/admin/testimonials')
  testimonials.value = res.testimonials
}

function setStatus(item: Testimonial, status: ModerationStatus) {
  const label = status === 'published' ? 'Publier' : 'Rejeter'
  askConfirm(
    {
      title: `${label} ce témoignage ?`,
      description: `Auteur : ${item.authorName} (${item.rating}/5).`,
      confirmLabel: label,
      danger: status === 'rejected',
    },
    async () => {
      await adminFetch(`/api/admin/testimonials/${item.id}`, { method: 'PUT', body: { status } })
      notifySuccess(`Témoignage ${status === 'published' ? 'publié' : 'rejeté'}`)
      await load()
    },
  )
}

function disable(item: Testimonial) {
  askConfirm(
    {
      title: 'Désactiver ce témoignage ?',
      description: 'Le témoignage sera archivé et masqué de l’accueil sans être supprimé.',
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/testimonials/${item.id}`, { method: 'DELETE' })
      notifySuccess('Témoignage désactivé')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Témoignages" subtitle="Modération">
    <p v-if="testimonials.length === 0" class="text-sm text-ink-muted">Aucun témoignage reçu.</p>

    <div v-else class="space-y-4">
      <UiAppCard v-for="item in testimonials" :key="item.id">
        <div class="space-y-3">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span class="text-sm font-medium text-ink">{{ item.authorName }}</span>
              <span v-if="item.authorRole" class="text-xs text-ink-muted ml-2">— {{ item.authorRole }}</span>
              <span class="text-xs text-gold ml-3">{{ item.rating }}/5</span>
            </div>
            <UiAppBadge :color="item.status === 'published' ? 'primary' : 'neutral'">
              {{ item.status }}
            </UiAppBadge>
          </div>
          <p class="text-sm text-ink-muted whitespace-pre-line">{{ item.body }}</p>
          <div class="flex gap-3 pt-2">
            <UButton variant="link" color="primary" size="xs" @click="setStatus(item, 'published')">Publier</UButton>
            <UButton variant="link" color="neutral" size="xs" @click="setStatus(item, 'rejected')">Rejeter</UButton>
            <UButton variant="link" color="error" size="xs" @click="disable(item)">Désactiver</UButton>
          </div>
        </div>
      </UiAppCard>
    </div>

    <UiAppConfirmModal
      v-model="confirmOpen"
      :title="confirmOptions.title"
      :description="confirmOptions.description"
      :confirm-label="confirmOptions.confirmLabel"
      :danger="confirmOptions.danger"
      :loading="confirmLoading"
      @confirm="executeConfirm"
    />
  </AdminPanel>
</template>
