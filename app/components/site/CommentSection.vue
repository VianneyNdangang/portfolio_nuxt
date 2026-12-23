<script setup lang="ts">
import { commentSubmitSchema } from '~~/shared/schemas/interactions'
import type { PublicComment } from '~~/shared/types'

const props = defineProps<{
  slug: string
  comments: PublicComment[]
}>()

const { t } = useI18n()
const api = useApi()
const { notifySuccess, notifyError } = useAppToast()

const form = reactive({
  authorName: '',
  authorEmail: '',
  body: '',
  website: '',
  startedAt: Date.now(),
})
const submitting = ref(false)
const feedback = ref('')
const errorMessage = ref('')

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

async function submit() {
  feedback.value = ''
  errorMessage.value = ''
  submitting.value = true
  try {
    const { data: res } = await api.post<{ message: string }>(
      `/api/projects/${props.slug}/comments`,
      { ...form },
    )
    feedback.value = res.message
    notifySuccess('Commentaire envoyé', res.message)
    form.authorName = ''
    form.authorEmail = ''
    form.body = ''
    form.website = ''
    form.startedAt = Date.now()
  } catch (err: unknown) {
    const msg = getApiErrorMessage(err, 'Impossible d’envoyer ce commentaire.')
    errorMessage.value = msg
    notifyError('Envoi impossible', msg)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="border-t border-line pt-14 mt-16">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div class="lg:col-span-6">
        <h2 class="font-serif text-3xl text-ink">{{ t('projects.commentsTitle') }}</h2>
        <p class="text-sm text-ink-muted mt-2">{{ t('projects.commentNotice') }}</p>

        <div v-if="comments.length === 0" class="mt-8 text-sm text-ink-muted border-l border-line-gold pl-4">
          Aucun commentaire publié pour le moment.
        </div>

        <ul v-else class="mt-8 space-y-6">
          <li v-for="comment in comments" :key="comment.id" class="border-b border-line pb-6">
            <div class="flex items-baseline justify-between gap-4">
              <p class="text-sm font-medium text-ink">{{ comment.authorName }}</p>
              <time :datetime="comment.createdAt" class="text-xs text-ink-muted">
                {{ formatDate(comment.createdAt) }}
              </time>
            </div>
            <p class="text-sm text-ink-muted leading-relaxed mt-3 whitespace-pre-line">
              {{ comment.body }}
            </p>
          </li>
        </ul>
      </div>

      <UiAppCard class="lg:col-span-6">
        <template #header>
          <h3 class="font-serif text-2xl text-ink">Laisser un commentaire</h3>
        </template>
        <UForm :schema="commentSubmitSchema" :state="form" class="space-y-5" @submit="submit">
          <div class="hidden" aria-hidden="true">
            <label for="comment-website">Ne pas remplir</label>
            <input id="comment-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
          </div>

          <UiAppField label="Nom" name="authorName" for-id="comment-name">
            <UiAppInput id="comment-name" v-model="form.authorName" />
          </UiAppField>

          <UiAppField label="E-mail (non affiché)" name="authorEmail" for-id="comment-email">
            <UiAppInput id="comment-email" v-model="form.authorEmail" type="email" />
          </UiAppField>

          <UiAppField label="Message" name="body" for-id="comment-body">
            <UiAppTextarea id="comment-body" v-model="form.body" :rows="4" />
          </UiAppField>

          <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
          <UiAppAlert v-if="feedback" color="primary" :description="feedback" />

          <UiAppButton type="submit" :loading="submitting" :disabled="submitting">
            {{ submitting ? 'Envoi...' : 'Envoyer le commentaire' }}
          </UiAppButton>
        </UForm>
      </UiAppCard>
    </div>
  </section>
</template>
