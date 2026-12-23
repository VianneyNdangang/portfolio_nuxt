import { readBody } from 'h3'
import { loginSchema } from '~~/shared/schemas/auth'
import { loginWithPassword } from '../../../services/authService'
import { writeSessionCookie } from '../../../utils/auth'
import { RateLimitError, toH3Error, zodToValidationError } from '../../../utils/errors'
import { checkRateLimit } from '../../../utils/rateLimit'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`login:${ipHash}`, 10, 15 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Trop de tentatives de connexion. Patiente 15 minutes.')
    }
    const raw = await readBody(event)
    const parsed = loginSchema.safeParse(raw)
    if (!parsed.success) throw zodToValidationError(parsed.error)

    const result = await loginWithPassword(parsed.data.email, parsed.data.password, ipHash)
    writeSessionCookie(event, result.rawToken, result.expiresAt)

    return {
      authenticated: true,
      twoFactorVerified: false,
      totpEnabled: true,
      maskedEmail: result.maskedEmail,
      devFallback: result.devFallback,
      csrfToken: result.csrfToken,
      user: result.user,
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
