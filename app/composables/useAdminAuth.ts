import type { AxiosRequestConfig } from 'axios'
import type { AuthSessionState } from '~~/shared/types'

export interface AdminRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
  params?: Record<string, unknown>
}

export function useAdminAuth() {
  const api = useApi()
  const session = useState<AuthSessionState>('admin-session', () => ({
    authenticated: false,
    twoFactorVerified: false,
    totpEnabled: false,
  }))

  async function refreshSession(): Promise<AuthSessionState> {
    // En SSR, on appelle la route Nitro en interne pour éviter tout échec de boucle HTTP externe.
    if (import.meta.server) {
      const requestFetch = useRequestFetch()
      const data = await requestFetch<AuthSessionState>('/api/admin/auth/me')
      session.value = data
      return data
    }
    const { data } = await api.get<AuthSessionState>('/api/admin/auth/me')
    session.value = data
    return data
  }

  async function adminFetch<T>(url: string, options: AdminRequestOptions = {}): Promise<T> {
    const config: AxiosRequestConfig = {
      url,
      method: options.method || 'GET',
      data: options.body,
      headers: options.headers,
      params: options.params,
    }
    const { data } = await api.request<T>(config)
    return data
  }

  async function logout(): Promise<void> {
    try {
      await api.post('/api/admin/auth/logout')
    } finally {
      session.value = {
        authenticated: false,
        twoFactorVerified: false,
        totpEnabled: false,
      }
      await navigateTo('/admin/login')
    }
  }

  return {
    session,
    refreshSession,
    adminFetch,
    logout,
  }
}
