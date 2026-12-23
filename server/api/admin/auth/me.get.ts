import { requireSession } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler((event) => {
  try {
    const session = event.context.adminSession
    if (!session) {
      return { authenticated: false, twoFactorVerified: false, totpEnabled: false }
    }
    const verified = requireSession(event)
    return {
      authenticated: true,
      twoFactorVerified: verified.twoFactorVerified,
      totpEnabled: verified.totpEnabled,
      csrfToken: verified.csrfToken,
      user: {
        id: verified.userId,
        email: verified.email,
        name: verified.name,
      },
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
