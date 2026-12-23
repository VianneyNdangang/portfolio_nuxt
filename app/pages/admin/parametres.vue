<script setup lang="ts">
import type { SiteSettingsMap } from '~~/shared/types'
import { passwordChangeSchema } from '~~/shared/schemas/auth'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Paramètres (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const form = reactive<SiteSettingsMap>({
  siteTitle: '',
  tagline: '',
  location: '',
  contactEmail: '',
  contactPhone: '',
  whatsappNumber: '',
  githubUrl: '',
  linkedinUrl: '',
  availabilityNote: '',
  legalName: '',
  legalAddress: '',
  hostingProvider: '',
})
const pwd = reactive({ currentPassword: '', newPassword: '' })
const message = ref('')
const pwdMessage = ref('')

async function load() {
  const res = await adminFetch<{ settings: SiteSettingsMap }>('/api/admin/settings')
  Object.assign(form, res.settings)
}

function save() {
  message.value = ''
  askConfirm(
    {
      title: 'Enregistrer les paramètres ?',
      description: 'Les nouvelles informations publiques seront affichées immédiatement sur le site.',
      confirmLabel: 'Enregistrer',
    },
    async () => {
      await adminFetch('/api/admin/settings', { method: 'PUT', body: { ...form } })
      message.value = 'Paramètres enregistrés.'
      notifySuccess('Paramètres enregistrés')
    },
  )
}

function changePassword() {
  pwdMessage.value = ''
  askConfirm(
    {
      title: 'Changer le mot de passe administrateur ?',
      description: 'Les autres sessions ouvertes seront fermées.',
      confirmLabel: 'Mettre à jour',
      danger: true,
    },
    async () => {
      const res = await adminFetch<{ message: string }>('/api/admin/auth/password', {
        method: 'POST',
        body: { ...pwd },
      })
      pwdMessage.value = res.message
      notifySuccess('Mot de passe mis à jour', res.message)
      pwd.currentPassword = ''
      pwd.newPassword = ''
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Paramètres du site" subtitle="Configuration">
    <UiAppCard>
      <form class="space-y-4" @submit.prevent="save">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UiAppField label="Nom affiché"><UiAppInput v-model="form.siteTitle" /></UiAppField>
          <UiAppField label="Ville / Pays"><UiAppInput v-model="form.location" /></UiAppField>
          <UiAppField label="E-mail public"><UiAppInput v-model="form.contactEmail" type="email" /></UiAppField>
          <UiAppField label="Téléphone"><UiAppInput v-model="form.contactPhone" /></UiAppField>
          <UiAppField label="GitHub (URL)"><UiAppInput v-model="form.githubUrl" type="url" /></UiAppField>
          <UiAppField label="LinkedIn (URL)"><UiAppInput v-model="form.linkedinUrl" type="url" /></UiAppField>
        </div>
        <UiAppField label="Note de disponibilité"><UiAppInput v-model="form.availabilityNote" /></UiAppField>
        <UiAppField label="Hébergeur (Mentions légales)"><UiAppInput v-model="form.hostingProvider" /></UiAppField>
        <UiAppAlert v-if="message" color="primary" :description="message" />
        <UiAppButton type="submit">Enregistrer</UiAppButton>
      </form>
    </UiAppCard>

    <UiAppCard class="max-w-xl">
      <template #header>
        <h2 class="text-lg font-semibold text-ink">Changer le mot de passe</h2>
      </template>
      <UForm :schema="passwordChangeSchema" :state="pwd" class="space-y-4" @submit="changePassword">
        <UiAppField label="Mot de passe actuel" name="currentPassword">
          <UiAppPasswordInput v-model="pwd.currentPassword" autocomplete="current-password" />
        </UiAppField>
        <UiAppField label="Nouveau mot de passe (12 caractères min.)" name="newPassword">
          <UiAppPasswordInput v-model="pwd.newPassword" autocomplete="new-password" />
        </UiAppField>
        <UiAppAlert v-if="pwdMessage" color="primary" :description="pwdMessage" />
        <UiAppButton type="submit" variant="outline">Mettre à jour le mot de passe</UiAppButton>
      </UForm>
    </UiAppCard>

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
