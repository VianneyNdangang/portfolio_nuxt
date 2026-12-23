import axios from 'axios'
import type { AuthSessionState } from '~~/shared/types'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const session = useState<AuthSessionState>('admin-session', () => ({
    authenticated: false,
    twoFactorVerified: false,
    totpEnabled: false,
  }))

  const instance = axios.create({
    baseURL: import.meta.server ? config.public.siteUrl || 'http://localhost:3000' : '',
    withCredentials: true,
    timeout: 15000,
    headers: {
      Accept: 'application/json',
    },
  })

  instance.interceptors.request.use((reqConfig) => {
    const method = (reqConfig.method || 'get').toUpperCase()
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && session.value.csrfToken) {
      reqConfig.headers.set('x-csrf-token', session.value.csrfToken)
    }
    if (import.meta.server) {
      const headers = useRequestHeaders(['cookie'])
      if (headers.cookie) {
        reqConfig.headers.set('cookie', headers.cookie)
      }
    }
    return reqConfig
  })

  return {
    provide: {
      api: instance,
    },
  }
})
