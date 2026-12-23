import { findActiveSessionByTokenHash, touchSession } from '../repositories/sessionRepository'
import { readSessionTokenHash } from '../utils/auth'

export default defineEventHandler(async (event) => {
  const tokenHash = readSessionTokenHash(event)
  if (!tokenHash) return

  try {
    const session = await findActiveSessionByTokenHash(tokenHash)
    if (!session) return

    event.context.adminSession = {
      sessionId: session.id,
      userId: session.userId,
      email: session.email,
      name: session.name,
      csrfToken: session.csrfToken,
      twoFactorVerified: session.twoFactorVerified,
      totpEnabled: session.totpEnabled,
    }

    if (event.path.startsWith('/api/admin/')) {
      void touchSession(session.id)
    }
  } catch {
    // En cas d'indisponibilité DB, on laisse la requête poursuivre sans session.
  }
})
