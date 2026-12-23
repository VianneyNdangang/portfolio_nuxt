<script setup lang="ts">
import { testimonialSubmitSchema } from '~~/shared/schemas/interactions'

const ratingOptions = [
  { label: '5 / 5', value: 5 },
  { label: '4 / 5', value: 4 },
  { label: '3 / 5', value: 3 },
  { label: '2 / 5', value: 2 },
  { label: '1 / 5', value: 1 },
]

const api = useApi()
const { notifySuccess, notifyError } = useAppToast()
const form = reactive({
  authorName: '',
  authorRole: '',
  rating: 5,
  body: '',
  website: '',
  startedAt: Date.now(),
})
const submitting = ref(false)
const feedback = ref('')
const errorMessage = ref('')

async function submit() {
  feedback.value = ''
  errorMessage.value = ''
  submitting.value = true
  try {
    const { data: res } = await api.post<{ message: string }>('/api/testimonials', { ...form })
    feedback.value = res.message
    notifySuccess('Retour envoyé', res.message)
    form.authorName = ''
    form.authorRole = ''
    form.rating = 5
    form.body = ''
    form.website = ''
    form.startedAt = Date.now()
  } catch (err: unknown) {
    const msg = getApiErrorMessage(err, 'Impossible d’enregistrer ton avis.')
    errorMessage.value = msg
    notifyError('Envoi impossible', msg)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UiAppCard>
    <template #header>
      <h3 class="font-serif text-2xl text-ink">Partager un retour</h3>
    </template>
    <UForm :schema="testimonialSubmitSchema" :state="form" class="space-y-5" @submit="submit">
      <div class="hidden" aria-hidden="true">
        <label for="testi-website">Ne pas remplir</label>
        <input id="testi-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UiAppField label="Nom" name="authorName" for-id="testi-name">
          <UiAppInput id="testi-name" v-model="form.authorName" />
        </UiAppField>
        <UiAppField label="Rôle ou activité (optionnel)" name="authorRole" for-id="testi-role">
          <UiAppInput id="testi-role" v-model="form.authorRole" />
        </UiAppField>
      </div>
      <UiAppField label="Note (1 à 5)" name="rating" for-id="testi-rating">
        <UiAppSelect id="testi-rating" v-model="form.rating" :items="ratingOptions" />
      </UiAppField>
      <UiAppField label="Ton retour" name="body" for-id="testi-body">
        <UiAppTextarea id="testi-body" v-model="form.body" :rows="4" />
      </UiAppField>
      <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
      <UiAppAlert v-if="feedback" color="primary" :description="feedback" />
      <UiAppButton type="submit" :loading="submitting" :disabled="submitting">
        {{ submitting ? 'Envoi...' : 'Envoyer pour relecture' }}
      </UiAppButton>
    </UForm>
  </UiAppCard>
</template>
