<script setup lang="ts">
import { contactSubmitSchema } from '~~/shared/schemas/interactions'

const api = useApi()
const { notifySuccess, notifyError } = useAppToast()
const form = reactive({
  senderName: '',
  senderEmail: '',
  subject: '',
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
    const { data: res } = await api.post<{ message: string }>('/api/contact', { ...form })
    feedback.value = res.message
    notifySuccess('Message envoyé', res.message)
    form.senderName = ''
    form.senderEmail = ''
    form.subject = ''
    form.body = ''
    form.website = ''
    form.startedAt = Date.now()
  } catch (err: unknown) {
    const msg = getApiErrorMessage(err, 'L’envoi a échoué. Vérifie tes champs.')
    errorMessage.value = msg
    notifyError('Envoi impossible', msg)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UForm :schema="contactSubmitSchema" :state="form" class="space-y-6" @submit="submit">
    <div class="hidden" aria-hidden="true">
      <label for="contact-website">Ne pas remplir</label>
      <input id="contact-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <UiAppField label="Nom" name="senderName" for-id="contact-name">
        <UiAppInput id="contact-name" v-model="form.senderName" />
      </UiAppField>

      <UiAppField label="Adresse e-mail" name="senderEmail" for-id="contact-email">
        <UiAppInput id="contact-email" v-model="form.senderEmail" type="email" />
      </UiAppField>
    </div>

    <UiAppField label="Sujet" name="subject" for-id="contact-subject">
      <UiAppInput
        id="contact-subject"
        v-model="form.subject"
        placeholder="Ex. Refonte de site web, application de suivi, logo"
      />
    </UiAppField>

    <UiAppField label="Ton besoin" name="body" for-id="contact-body">
      <UiAppTextarea
        id="contact-body"
        v-model="form.body"
        :rows="6"
        placeholder="Décris brièvement le contexte, l’objectif et l’échéance souhaitée."
      />
    </UiAppField>

    <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
    <UiAppAlert v-if="feedback" color="primary" :description="feedback" />

    <UiAppButton type="submit" :loading="submitting" :disabled="submitting">
      {{ submitting ? 'Envoi en cours...' : 'Envoyer le message' }}
    </UiAppButton>
  </UForm>
</template>
