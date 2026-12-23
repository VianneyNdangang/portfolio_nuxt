<script setup lang="ts">
import type { AdminComment, ModerationStatus } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Commentaires (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()
const comments = ref<AdminComment[]>([])

async function load() {
  const res = await adminFetch<{ comments: AdminComment[] }>('/api/admin/comments')
  comments.value = res.comments
}

function setStatus(c: AdminComment, status: ModerationStatus) {
  const label = status === 'published' ? 'Publier' : 'Rejeter'
  askConfirm(
    {
      title: `${label} ce commentaire ?`,
      description: `Auteur : ${c.authorName}.`,
      confirmLabel: label,
      danger: status === 'rejected',
    },
    async () => {
      await adminFetch(`/api/admin/comments/${c.id}`, { method: 'PUT', body: { status } })
      notifySuccess(`Commentaire ${status === 'published' ? 'publié' : 'rejeté'}`)
      await load()
    },
  )
}

function disable(c: AdminComment) {
  askConfirm(
    {
      title: 'Désactiver ce commentaire ?',
      description: 'Le commentaire sera archivé et masqué du site public sans être supprimé.',
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/comments/${c.id}`, { method: 'DELETE' })
      notifySuccess('Commentaire désactivé')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Commentaires" subtitle="Modération">
    <p v-if="comments.length === 0" class="text-sm text-ink-muted">Aucun commentaire reçu.</p>

    <div v-else class="space-y-4">
      <UiAppCard v-for="c in comments" :key="c.id">
        <div class="space-y-3">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span class="text-sm font-medium text-ink">{{ c.authorName }}</span>
              <span class="text-xs text-ink-muted ml-2">({{ c.authorEmail }})</span>
              <span v-if="c.projectTitle" class="text-xs text-gold ml-3">{{ c.projectTitle }}</span>
            </div>
            <UiAppBadge :color="c.status === 'published' ? 'primary' : 'neutral'">
              {{ c.status }}
            </UiAppBadge>
          </div>
          <p class="text-sm text-ink-muted whitespace-pre-line">{{ c.body }}</p>
          <div class="flex gap-3 pt-2">
            <UButton variant="link" color="primary" size="xs" @click="setStatus(c, 'published')">Publier</UButton>
            <UButton variant="link" color="neutral" size="xs" @click="setStatus(c, 'rejected')">Rejeter</UButton>
            <UButton variant="link" color="error" size="xs" @click="disable(c)">Désactiver</UButton>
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
