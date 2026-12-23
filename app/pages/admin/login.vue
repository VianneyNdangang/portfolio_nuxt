<script setup lang="ts">
import { loginSchema, totpVerifySchema } from '~~/shared/schemas/auth'
import type { AuthSessionState } from '~~/shared/types'

definePageMeta({ layout: false })
useHead({
  title: 'Connexion administration',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const api = useApi()
const { session, adminFetch } = useAdminAuth()
const { notifySuccess, notifyError } = useAppToast()
const step = ref<'password' | 'code'>('password')

const loginForm = reactive({ email: '', password: '' })
const codeForm = reactive({ code: '' })
const maskedEmail = ref('')
const devFallback = ref(false)
const infoMessage = ref('')
const errorMessage = ref('')
const loading = ref(false)
const resending = ref(false)

async function submitPassword() {
  errorMessage.value = ''
  infoMessage.value = ''
  loading.value = true
  try {
    const { data: res } = await api.post<AuthSessionState>('/api/admin/auth/login', {
      email: loginForm.email,
      password: loginForm.password,
    })
    session.value = res
    loginForm.password = ''
    maskedEmail.value = res.maskedEmail || ''
    devFallback.value = Boolean(res.devFallback)
    infoMessage.value = res.devFallback
      ? 'SMTP non configuré en local : le code à 6 chiffres est affiché dans les logs du serveur.'
      : `Un code de confirmation à 6 chiffres a été envoyé à ${maskedEmail.value}.`
    notifySuccess('Code généré', infoMessage.value)
    step.value = 'code'
  } catch (err: unknown) {
    const msg = getApiErrorMessage(err, 'Connexion refusée.')
    errorMessage.value = msg
    notifyError('Connexion refusée', msg)
  } finally {
    loading.value = false
  }
}

async function submitCode() {
  errorMessage.value = ''
  loading.value = true
  try {
    const res = await adminFetch<{
      authenticated: boolean
      twoFactorVerified: boolean
      csrfToken: string
    }>('/api/admin/auth/verify-code', {
      method: 'POST',
      body: { code: codeForm.code },
    })
    session.value = {
      ...session.value,
      authenticated: true,
      twoFactorVerified: true,
      totpEnabled: true,
      csrfToken: res.csrfToken,
    }
    notifySuccess('Connexion réussie')
    await navigateTo('/admin')
  } catch (err: unknown) {
    const msg = getApiErrorMessage(err, 'Code invalide.')
    errorMessage.value = msg
    notifyError('Validation impossible', msg)
  } finally {
    loading.value = false
  }
}

async function resendCode() {
  errorMessage.value = ''
  resending.value = true
  try {
    const res = await adminFetch<{ message: string; devFallback?: boolean }>(
      '/api/admin/auth/resend-code',
      { method: 'POST' },
    )
    infoMessage.value = res.message
    devFallback.value = Boolean(res.devFallback)
  } catch (err: unknown) {
    errorMessage.value = getApiErrorMessage(err, 'Impossible de renvoyer le code.')
  } finally {
    resending.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-bg text-ink flex items-center justify-center px-6 py-12">
    <UiAppCard gold class="w-full max-w-md p-2 md:p-4">
      <template #header>
        <p class="text-xs uppercase tracking-[0.2em] text-gold mb-2">Espace privé</p>
        <h1 class="text-3xl font-semibold text-ink">Administration</h1>
      </template>

      <UForm
        v-if="step === 'password'"
        :schema="loginSchema"
        :state="loginForm"
        class="space-y-5"
        @submit="submitPassword"
      >
        <UiAppField label="E-mail" name="email" for-id="login-email">
          <UiAppInput id="login-email" v-model="loginForm.email" type="email" autocomplete="username" />
        </UiAppField>
        <UiAppField label="Mot de passe" name="password" for-id="login-password">
          <UiAppPasswordInput
            id="login-password"
            v-model="loginForm.password"
            autocomplete="current-password"
          />
        </UiAppField>
        <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />
        <UiAppButton type="submit" :loading="loading" :disabled="loading" class="w-full justify-center">
          {{ loading ? 'Vérification...' : 'Recevoir le code par e-mail' }}
        </UiAppButton>
      </UForm>

      <UForm
        v-else
        :schema="totpVerifySchema"
        :state="codeForm"
        class="space-y-5"
        @submit="submitCode"
      >
        <UiAppAlert v-if="infoMessage" color="primary" :description="infoMessage" />

        <UiAppField label="Code à 6 chiffres" name="code" for-id="login-code">
          <UiAppPinInput id="login-code" v-model="codeForm.code" :length="6" />
        </UiAppField>

        <UiAppAlert v-if="errorMessage" color="error" :description="errorMessage" />

        <UiAppButton type="submit" :loading="loading" :disabled="loading" class="w-full justify-center">
          {{ loading ? 'Validation...' : 'Valider la connexion' }}
        </UiAppButton>

        <div class="flex items-center justify-between pt-2 text-xs">
          <UiAppButton variant="ghost" size="sm" :disabled="resending" @click="resendCode">
            {{ resending ? 'Envoi...' : 'Renvoyer un code' }}
          </UiAppButton>
          <UiAppButton variant="ghost" size="sm" @click="step = 'password'">
            Retour
          </UiAppButton>
        </div>
      </UForm>
    </UiAppCard>
  </div>
</template>
