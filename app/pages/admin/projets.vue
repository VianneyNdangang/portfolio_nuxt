<script setup lang="ts">
import type { Project } from '~~/shared/types'
import { projectSchema } from '~~/shared/schemas/projects'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Projets (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess, notifyError } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const projects = ref<Project[]>([])
const editingId = ref<number | null>(null)
const message = ref('')
const errorMessage = ref('')
const stackInput = ref('')

const categoryItems = [
  { label: 'Développement', value: 'dev' },
  { label: 'Graphisme', value: 'graphisme' },
]
const statusItems = [
  { label: 'Brouillon', value: 'draft' },
  { label: 'Publié', value: 'published' },
]

const emptyForm = () => ({
  slug: '',
  title: '',
  subtitle: '',
  category: 'dev' as 'dev' | 'graphisme',
  contextText: '',
  roleText: '',
  description: '',
  resultText: '',
  demoUrl: '',
  repoUrl: '',
  status: 'draft' as 'draft' | 'published',
  featured: false,
  sortOrder: 0,
  yearLabel: String(new Date().getFullYear()),
})

const form = reactive(emptyForm())

async function loadProjects() {
  const res = await adminFetch<{ projects: Project[] }>('/api/admin/projects')
  projects.value = res.projects
}

function startEdit(p: Project) {
  editingId.value = p.id
  Object.assign(form, {
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    contextText: p.contextText,
    roleText: p.roleText,
    description: p.description,
    resultText: p.resultText,
    demoUrl: p.demoUrl || '',
    repoUrl: p.repoUrl || '',
    status: p.status,
    featured: p.featured,
    sortOrder: p.sortOrder,
    yearLabel: p.yearLabel || '',
  })
  stackInput.value = p.stack.join(', ')
  message.value = ''
  errorMessage.value = ''
}

function resetForm() {
  editingId.value = null
  Object.assign(form, emptyForm())
  stackInput.value = ''
}

function saveProject() {
  message.value = ''
  errorMessage.value = ''
  const isUpdate = Boolean(editingId.value)
  askConfirm(
    {
      title: isUpdate ? 'Mettre à jour ce projet ?' : 'Créer ce projet ?',
      description: `« ${form.title} » sera enregistré avec le statut ${form.status === 'published' ? 'Publié' : 'Brouillon'}.`,
      confirmLabel: isUpdate ? 'Mettre à jour' : 'Enregistrer',
    },
    async () => {
      const payload = {
        ...form,
        stack: stackInput.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }
      try {
        if (editingId.value) {
          await adminFetch(`/api/admin/projects/${editingId.value}`, { method: 'PUT', body: payload })
          message.value = 'Projet mis à jour.'
          notifySuccess('Projet mis à jour')
        } else {
          await adminFetch('/api/admin/projects', { method: 'POST', body: payload })
          message.value = 'Projet créé.'
          notifySuccess('Projet créé')
        }
        resetForm()
        await loadProjects()
      } catch (err: unknown) {
        const msg = getApiErrorMessage(err, 'Erreur lors de l’enregistrement.')
        errorMessage.value = msg
        notifyError('Enregistrement impossible', msg)
      }
    },
  )
}

function disableProject(p: Project) {
  askConfirm(
    {
      title: 'Désactiver ce projet ?',
      description: `« ${p.title} » passera en brouillon et sera masqué du site public sans être supprimé.`,
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/projects/${p.id}`, { method: 'DELETE' })
      notifySuccess('Projet désactivé')
      await loadProjects()
    },
  )
}

async function uploadImage(projectId: number, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const altText = prompt('Texte alternatif de l’image :', file.name.replace(/\.[^.]+$/, ''))
  if (!altText) return
  const fd = new FormData()
  fd.append('file', file)
  fd.append('altText', altText)
  fd.append('isCover', 'true')
  await adminFetch(`/api/admin/projects/${projectId}/images`, { method: 'POST', body: fd })
  notifySuccess('Image ajoutée')
  input.value = ''
  await loadProjects()
}

onMounted(loadProjects)
</script>

<template>
  <AdminPanel title="Projets" subtitle="Contenu">
    <template #right>
      <UiAppButton v-if="editingId" variant="outline" size="sm" @click="resetForm">Nouveau projet</UiAppButton>
    </template>

    <UiAppCard>
      <template #header>
        <h2 class="text-lg font-semibold text-ink">{{ editingId ? 'Modifier le projet' : 'Ajouter un projet' }}</h2>
      </template>
      <UForm :schema="projectSchema" :state="form" class="space-y-5" @submit="saveProject">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UiAppField label="Titre" name="title"><UiAppInput v-model="form.title" /></UiAppField>
          <UiAppField label="Slug (URL)" name="slug"><UiAppInput v-model="form.slug" /></UiAppField>
        </div>
        <UiAppField label="Sous-titre" name="subtitle"><UiAppInput v-model="form.subtitle" /></UiAppField>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <UiAppField label="Catégorie" name="category"><UiAppSelect v-model="form.category" :items="categoryItems" /></UiAppField>
          <UiAppField label="Statut" name="status"><UiAppSelect v-model="form.status" :items="statusItems" /></UiAppField>
          <UiAppField label="Ordre" name="sortOrder"><UiAppInput v-model.number="form.sortOrder" type="number" /></UiAppField>
          <UiAppField label="Année" name="yearLabel"><UiAppInput v-model="form.yearLabel" /></UiAppField>
        </div>
        <UiAppField label="Stack (séparée par des virgules)"><UiAppInput v-model="stackInput" /></UiAppField>
        <UiAppField label="Contexte / Besoin" name="contextText"><UiAppTextarea v-model="form.contextText" :rows="2" /></UiAppField>
        <UiAppField label="Mon rôle" name="roleText"><UiAppTextarea v-model="form.roleText" :rows="2" /></UiAppField>
        <UiAppField label="Description détaillée" name="description"><UiAppTextarea v-model="form.description" :rows="4" /></UiAppField>
        <UiAppField label="Résultat" name="resultText"><UiAppTextarea v-model="form.resultText" :rows="2" /></UiAppField>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UiAppField label="Lien démo (optionnel)" name="demoUrl"><UiAppInput v-model="form.demoUrl" type="url" /></UiAppField>
          <UiAppField label="Lien dépôt (optionnel)" name="repoUrl"><UiAppInput v-model="form.repoUrl" type="url" /></UiAppField>
        </div>
        <UiAppCheckbox v-model="form.featured" label="Afficher en vedette sur l’accueil" />
        <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
        <UiAppAlert v-if="message" color="primary" :description="message" />
        <div>
          <UiAppButton type="submit">{{ editingId ? 'Mettre à jour' : 'Enregistrer' }}</UiAppButton>
        </div>
      </UForm>
    </UiAppCard>

    <div class="space-y-3">
      <UiAppCard v-for="p in projects" :key="p.id">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-lg font-semibold text-ink">{{ p.title }}</p>
            <div class="flex flex-wrap items-center gap-2 mt-2">
              <UiAppBadge color="neutral" variant="outline">{{ p.category }}</UiAppBadge>
              <UiAppBadge :color="p.status === 'published' ? 'primary' : 'neutral'">
                {{ p.status === 'published' ? 'Publié' : 'Brouillon' }}
              </UiAppBadge>
              <span class="text-xs text-ink-muted">{{ p.images?.length || 0 }} image(s)</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label class="inline-flex items-center rounded-lg px-3 py-1.5 text-xs border border-line text-ink-muted hover:border-gold cursor-pointer">
              Ajouter image
              <input type="file" accept="image/*" class="hidden" @change="(e) => uploadImage(p.id, e)" />
            </label>
            <UButton variant="link" color="primary" size="xs" @click="startEdit(p)">Modifier</UButton>
            <UButton variant="link" color="error" size="xs" @click="disableProject(p)">Désactiver</UButton>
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
