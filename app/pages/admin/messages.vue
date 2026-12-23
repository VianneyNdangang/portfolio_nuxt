<script setup lang="ts">
import type { ContactMessage } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Messages (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()
const messages = ref<ContactMessage[]>([])

async function load() {
  const res = await adminFetch<{ messages: ContactMessage[] }>('/api/admin/messages')
  messages.value = res.messages
}

function toggleRead(msg: ContactMessage) {
  askConfirm(
    {
      title: msg.isRead ? 'Marquer comme non lu ?' : 'Marquer comme lu ?',
      description: `Sujet : ${msg.subject}.`,
      confirmLabel: 'Confirmer',
    },
    async () => {
      await adminFetch(`/api/admin/messages/${msg.id}`, { method: 'PUT', body: { isRead: !msg.isRead } })
      notifySuccess('Statut mis à jour')
      await load()
    },
  )
}

function disable(msg: ContactMessage) {
  askConfirm(
    {
      title: 'Désactiver ce message ?',
      description: 'Le message sera archivé sans être supprimé de la base.',
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/messages/${msg.id}`, { method: 'DELETE' })
      notifySuccess('Message désactivé')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Messages reçus" subtitle="Contact">
    <p v-if="messages.length === 0" class="text-sm text-ink-muted">Aucun message pour le moment.</p>

    <div v-else class="space-y-4">
      <UiAppCard v-for="msg in messages" :key="msg.id">
        <div class="space-y-3">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p class="text-lg font-semibold text-ink">{{ msg.subject }}</p>
              <p class="text-xs text-ink-muted mt-1">{{ msg.senderName }} — {{ msg.senderEmail }}</p>
            </div>
            <UiAppBadge :color="msg.isRead ? 'neutral' : 'primary'">
              {{ msg.isRead ? 'Lu' : 'Nouveau' }}
            </UiAppBadge>
          </div>
          <p class="text-sm text-ink-muted whitespace-pre-line">{{ msg.body }}</p>
          <div class="flex gap-3 pt-2">
            <UButton variant="link" color="primary" size="xs" @click="toggleRead(msg)">
              {{ msg.isRead ? 'Marquer non lu' : 'Marquer lu' }}
            </UButton>
            <UButton variant="link" color="error" size="xs" @click="disable(msg)">Désactiver</UButton>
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
