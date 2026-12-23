<script setup lang="ts">
import type { PrivateLinkSummary, Project } from '~~/shared/types'
import { privateLinkCreateSchema } from '~~/shared/schemas/interactions'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Liens privés (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const links = ref<PrivateLinkSummary[]>([])
const projects = ref<Project[]>([])
const createdUrl = ref('')

const form = reactive({
  label: '',
  projectId: 0,
  expiresInDays: 14,
  maxViews: null as number | null,
  demoUrl: '',
  username: '',
  password: '',
  notes: '',
})

const projectOptions = computed(() => [
  { label: 'Aucun', value: 0 },
  ...projects.value.map((p) => ({ label: p.title, value: p.id })),
])

async function load() {
  const [linkRes, projRes] = await Promise.all([
    adminFetch<{ links: PrivateLinkSummary[] }>('/api/admin/private-links'),
    adminFetch<{ projects: Project[] }>('/api/admin/projects'),
  ])
  links.value = linkRes.links
  projects.value = projRes.projects
}

function createLink() {
  createdUrl.value = ''
  askConfirm(
    {
      title: 'Générer ce lien privé ?',
      description: `« ${form.label} » expirera dans ${form.expiresInDays} jours.`,
      confirmLabel: 'Générer',
    },
    async () => {
      const res = await adminFetch<{ url: string }>('/api/admin/private-links', {
        method: 'POST',
        body: {
          ...form,
          projectId: form.projectId || null,
          maxViews: form.maxViews || null,
        },
      })
      createdUrl.value = res.url
      notifySuccess('Lien privé généré')
      form.label = ''
      form.demoUrl = ''
      form.username = ''
      form.password = ''
      form.notes = ''
      await load()
    },
  )
}

function revoke(link: PrivateLinkSummary) {
  askConfirm(
    {
      title: 'Révoquer ce lien ?',
      description: `« ${link.label} » ne pourra plus être consulté.`,
      confirmLabel: 'Révoquer',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/private-links/${link.id}/revoke`, { method: 'POST' })
      notifySuccess('Lien révoqué')
      await load()
    },
  )
}

function disable(link: PrivateLinkSummary) {
  askConfirm(
    {
      title: 'Désactiver ce lien ?',
      description: `« ${link.label} » sera archivé et désactivé sans être supprimé.`,
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/private-links/${link.id}`, { method: 'DELETE' })
      notifySuccess('Lien désactivé')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Liens privés" subtitle="Partage chiffré">
    <UiAppAlert
      v-if="createdUrl"
      color="primary"
      title="Lien créé (copie-le maintenant)"
      :description="createdUrl"
    />

    <UiAppCard>
      <UForm :schema="privateLinkCreateSchema" :state="form" class="space-y-4" @submit="createLink">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UiAppField label="Libellé" name="label"><UiAppInput v-model="form.label" /></UiAppField>
          <UiAppField label="Projet associé (optionnel)" name="projectId"><UiAppSelect v-model="form.projectId" :items="projectOptions" /></UiAppField>
          <UiAppField label="Expiration (jours)" name="expiresInDays"><UiAppInput v-model.number="form.expiresInDays" type="number" /></UiAppField>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UiAppField label="URL de démo" name="demoUrl"><UiAppInput v-model="form.demoUrl" type="url" /></UiAppField>
          <UiAppField label="Identifiant démo" name="username"><UiAppInput v-model="form.username" /></UiAppField>
          <UiAppField label="Mot de passe démo" name="password"><UiAppPasswordInput v-model="form.password" autocomplete="new-password" /></UiAppField>
        </div>
        <UiAppField label="Notes privées" name="notes"><UiAppTextarea v-model="form.notes" :rows="2" /></UiAppField>
        <UiAppButton type="submit">Générer le lien</UiAppButton>
      </UForm>
    </UiAppCard>

    <div class="space-y-3">
      <UiAppCard v-for="link in links" :key="link.id">
        <div class="flex flex-wrap justify-between gap-4 text-sm">
          <div>
            <p class="text-ink font-medium">{{ link.label }}</p>
            <p class="text-xs text-ink-muted mt-1">
              Expire le {{ new Date(link.expiresAt).toLocaleDateString('fr-FR') }} · {{ link.viewCount }} vue(s)
              <UiAppBadge v-if="link.revoked" color="error" class="ml-2">Révoqué</UiAppBadge>
            </p>
          </div>
          <div class="flex gap-3">
            <UButton v-if="!link.revoked" variant="link" color="primary" size="xs" @click="revoke(link)">
              Révoquer
            </UButton>
            <UButton variant="link" color="error" size="xs" @click="disable(link)">Désactiver</UButton>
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
