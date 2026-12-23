<script setup lang="ts">
import type { PhotoSlot, SitePhoto } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Photos (Admin)', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const { notifySuccess, notifyError } = useAppToast()
const { confirmOpen, confirmLoading, confirmOptions, askConfirm, executeConfirm } = useAdminConfirm()

const photos = ref<SitePhoto[]>([])
const fileRef = ref<File | null>(null)
const altText = ref('')
const slot = ref<PhotoSlot>('hero')
const isPrimary = ref(false)
const sortOrder = ref(0)
const message = ref('')
const errorMessage = ref('')

const slotItems = [
  { label: 'Portrait principal (Accueil)', value: 'hero' },
  { label: 'Page À propos', value: 'about' },
  { label: 'Galerie', value: 'gallery' },
]

async function load() {
  const res = await adminFetch<{ photos: SitePhoto[] }>('/api/admin/photos')
  photos.value = res.photos
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  fileRef.value = input.files?.[0] || null
}

function upload() {
  message.value = ''
  errorMessage.value = ''
  if (!fileRef.value) {
    errorMessage.value = 'Sélectionne un fichier image.'
    return
  }
  askConfirm(
    {
      title: 'Téléverser cette photo ?',
      description: `Emplacement : ${slot.value}. L’image sera convertie en WebP.`,
      confirmLabel: 'Téléverser',
    },
    async () => {
      if (!fileRef.value) return
      const fd = new FormData()
      fd.append('file', fileRef.value)
      fd.append('altText', altText.value)
      fd.append('slot', slot.value)
      fd.append('isPrimary', String(isPrimary.value))
      fd.append('sortOrder', String(sortOrder.value))
      try {
        await adminFetch('/api/admin/photos', { method: 'POST', body: fd })
        fileRef.value = null
        altText.value = ''
        isPrimary.value = false
        message.value = 'Photo convertie en WebP et enregistrée.'
        notifySuccess('Photo ajoutée', message.value)
        await load()
      } catch (err: unknown) {
        const msg = getApiErrorMessage(err, 'Échec du téléversement.')
        errorMessage.value = msg
        notifyError('Téléversement impossible', msg)
      }
    },
  )
}

function setPrimary(photo: SitePhoto) {
  askConfirm(
    {
      title: 'Définir comme photo principale ?',
      description: 'Cette photo sera utilisée sur la hero section et pour og:image.',
      confirmLabel: 'Confirmer',
    },
    async () => {
      await adminFetch(`/api/admin/photos/${photo.id}`, {
        method: 'PUT',
        body: { altText: photo.altText, slot: photo.slot, isPrimary: true, sortOrder: photo.sortOrder },
      })
      notifySuccess('Photo principale mise à jour')
      await load()
    },
  )
}

function disable(photo: SitePhoto) {
  askConfirm(
    {
      title: 'Désactiver cette photo ?',
      description: 'La photo sera masquée du site mais conservée dans la base et sur le disque.',
      confirmLabel: 'Désactiver',
      danger: true,
    },
    async () => {
      await adminFetch(`/api/admin/photos/${photo.id}`, { method: 'DELETE' })
      notifySuccess('Photo désactivée')
      await load()
    },
  )
}

onMounted(load)
</script>

<template>
  <AdminPanel title="Photos de Vianney" subtitle="Médias">
    <UiAppCard>
      <form class="space-y-4" @submit.prevent="upload">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UiAppField label="Fichier image (JPG, PNG, WebP, AVIF — max 8 Mo)">
            <input type="file" accept="image/*" required class="text-sm text-ink-muted" @change="onFileChange" />
          </UiAppField>
          <UiAppField label="Texte alternatif">
            <UiAppInput v-model="altText" required />
          </UiAppField>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <UiAppField label="Emplacement"><UiAppSelect v-model="slot" :items="slotItems" /></UiAppField>
          <UiAppField label="Ordre"><UiAppInput v-model.number="sortOrder" type="number" /></UiAppField>
          <UiAppCheckbox v-model="isPrimary" label="Photo principale (og:image)" class="mt-5" />
        </div>
        <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
        <UiAppAlert v-if="message" color="primary" :description="message" />
        <UiAppButton type="submit">Téléverser</UiAppButton>
      </form>
    </UiAppCard>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <UiAppCard v-for="photo in photos" :key="photo.id" body-class="p-0">
        <div class="aspect-[4/5] overflow-hidden bg-bg">
          <img
            :src="`/api/media/${photo.filename}`"
            :alt="photo.altText"
            class="w-full h-full object-cover object-top"
          />
        </div>
        <div class="p-4 space-y-2">
          <p class="text-sm text-ink">{{ photo.altText }}</p>
          <div class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <UiAppBadge color="neutral" variant="outline">{{ photo.slot }}</UiAppBadge>
            <span>{{ photo.width }}×{{ photo.height }}</span>
            <UiAppBadge v-if="photo.isPrimary">Principale</UiAppBadge>
          </div>
          <div class="flex gap-3 pt-2">
            <UButton v-if="!photo.isPrimary" variant="link" color="primary" size="xs" @click="setPrimary(photo)">
              Rendre principale
            </UButton>
            <UButton variant="link" color="error" size="xs" @click="disable(photo)">Désactiver</UButton>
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
