export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/admin/login' || to.path === '/en/admin/login') return

  const { session, refreshSession } = useAdminAuth()
  if (!session.value.authenticated || !session.value.twoFactorVerified) {
    try {
      await refreshSession()
    } catch {
      if (import.meta.server) return
      return navigateTo('/admin/login')
    }
  }

  if (!session.value.authenticated || !session.value.twoFactorVerified) {
    return navigateTo('/admin/login')
  }
})
