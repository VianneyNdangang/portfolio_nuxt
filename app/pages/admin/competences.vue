<script setup lang="ts">
import type { Skill } from '~~/shared/types'
import { skillSchema } from '~~/shared/schemas/content'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Compétences (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const skills = ref<Skill[]>([])
const categoryItems = [
  { label: 'Développement', value: 'dev' },
  { label: 'Conception', value: 'conception' },
  { label: 'Graphisme', value: 'graphisme' },
]
const form = reactive({
  category: 'dev' as 'dev' | 'conception' | 'graphisme',
  name: '',
  level: '',
  sortOrder: 0,
})

async function load() {
  const res = await adminFetch<{ skills: Skill[] }>('/api/admin/skills')
  skills.value = res.skills
}

function addSkill() {
  askConfirm(
    {
      title: 'Ajouter cette compétence ?',
      description: `« ${form.name} » sera ajoutée dans la catégorie ${form.category}.`,
      confirmLabel: 'Ajouter',
    },
    async () => {
      await adminFetch('/api/admin/skills', { method: 'POST', body: form })
      notifySuccess('Compétence ajoutée')
      form.name = ''
      form.level = ''
      await load()
    },
  )
}

function disableSkill(skill: Skill) {
  askConfirm(
    {
      title: 'Désactiver cette compétence ?',
      description: `« ${skill.name} » sera masquée du site public sans être supprimée.`,
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/skills/${skill.id}`, { method: 'DELETE' })
      notifySuccess('Compétence désactivée')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Compétences" subtitle="Contenu">
    <UiAppCard>
      <UForm
        :schema="skillSchema"
        :state="form"
        class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        @submit="addSkill"
      >
        <UiAppField label="Catégorie" name="category">
          <UiAppSelect v-model="form.category" :items="categoryItems" />
        </UiAppField>
        <UiAppField label="Nom" name="name">
          <UiAppInput v-model="form.name" />
        </UiAppField>
        <UiAppField label="Niveau (optionnel)" name="level">
          <UiAppInput v-model="form.level" />
        </UiAppField>
        <UiAppButton type="submit">Ajouter</UiAppButton>
      </UForm>
    </UiAppCard>

    <ul class="divide-y divide-line rounded-md border border-line bg-surface overflow-hidden">
      <li v-for="skill in skills" :key="skill.id" class="p-4 flex items-center justify-between gap-4 text-sm">
        <div class="flex items-center gap-3">
          <span class="text-ink">{{ skill.name }}</span>
          <UiAppBadge>{{ skill.category }}</UiAppBadge>
          <span v-if="skill.level" class="text-xs text-ink-muted">({{ skill.level }})</span>
        </div>
        <UButton variant="link" color="error" size="xs" @click="disableSkill(skill)">
          Désactiver
        </UButton>
      </li>
    </ul>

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
