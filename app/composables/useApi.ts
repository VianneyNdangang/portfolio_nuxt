import axios, { type AxiosInstance } from 'axios'

export function useApi(): AxiosInstance {
  return useNuxtApp().$api
}

export function getApiErrorMessage(err: unknown, fallback = 'Une erreur est survenue.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; data?: { error?: { message?: string } } }
      | undefined
    return data?.data?.error?.message || data?.message || fallback
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return fallback
}
