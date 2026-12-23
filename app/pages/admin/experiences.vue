<script setup lang="ts">
import type { Experience } from '~~/shared/types'
import { experienceSchema } from '~~/shared/schemas/content'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Parcours (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const experiences = ref<Experience[]>([])
const kindItems = [
  { label: 'Expérience', value: 'work' },
  { label: 'Formation', value: 'education' },
]
const form = reactive({
  kind: 'work' as 'work' | 'education',
  organization: '',
  roleTitle: '',
  periodLabel: '',
  location: 'Douala, Cameroun',
  summary: '',
  sortOrder: 0,
})

async function load() {
  const res = await adminFetch<{ experiences: Experience[] }>('/api/admin/experiences')
  experiences.value = res.experiences
}

function add() {
  askConfirm(
    {
      title: 'Ajouter cette entrée au parcours ?',
      description: `${form.organization} — ${form.roleTitle}.`,
      confirmLabel: 'Ajouter',
    },
    async () => {
      await adminFetch('/api/admin/experiences', { method: 'POST', body: form })
      notifySuccess('Entrée ajoutée')
      form.organization = ''
      form.roleTitle = ''
      form.periodLabel = ''
      form.summary = ''
      await load()
    },
  )
}

function disable(exp: Experience) {
  askConfirm(
    {
      title: 'Désactiver cette entrée ?',
      description: `« ${exp.organization} » sera masquée sans être supprimée.`,
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/experiences/${exp.id}`, { method: 'DELETE' })
      notifySuccess('Entrée désactivée')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Parcours et formation" subtitle="Contenu">
    <UiAppCard>
      <UForm :schema="experienceSchema" :state="form" class="space-y-4" @submit="add">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UiAppField label="Type" name="kind"><UiAppSelect v-model="form.kind" :items="kindItems" /></UiAppField>
          <UiAppField label="Organisation" name="organization"><UiAppInput v-model="form.organization" /></UiAppField>
          <UiAppField label="Période" name="periodLabel"><UiAppInput v-model="form.periodLabel" /></UiAppField>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UiAppField label="Intitulé" name="roleTitle"><UiAppInput v-model="form.roleTitle" /></UiAppField>
          <UiAppField label="Lieu" name="location"><UiAppInput v-model="form.location" /></UiAppField>
        </div>
        <UiAppField label="Résumé" name="summary"><UiAppTextarea v-model="form.summary" :rows="3" /></UiAppField>
        <UiAppButton type="submit">Ajouter</UiAppButton>
      </UForm>
    </UiAppCard>

    <div class="space-y-3">
      <UiAppCard v-for="exp in experiences" :key="exp.id">
        <div class="flex justify-between gap-4">
          <div>
            <p class="text-lg font-semibold text-ink">{{ exp.organization }}</p>
            <p class="text-xs text-gold mt-1">{{ exp.roleTitle }} — {{ exp.periodLabel }}</p>
            <p class="text-sm text-ink-muted mt-2">{{ exp.summary }}</p>
          </div>
          <UButton variant="link" color="error" size="xs" class="self-start" @click="disable(exp)">
            Désactiver
          </UButton>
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
