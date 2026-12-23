import { readBody } from 'h3'
import { totpVerifySchema } from '~~/shared/schemas/auth'
import { verifyEmailTwoFactorAndRotateSession } from '../../../services/authService'
import { assertCsrf, requireSession, writeSessionCookie } from '../../../utils/auth'
import { RateLimitError, toH3Error, zodToValidationError } from '../../../utils/errors'
import { checkRateLimit } from '../../../utils/rateLimit'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireSession(event)
    assertCsrf(event, session)

    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`otp:${ipHash}`, 10, 10 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Trop de codes erronés. Patiente quelques minutes.')
    }

    const raw = await readBody(event)
    const parsed = totpVerifySchema.safeParse(raw)
    if (!parsed.success) throw zodToValidationError(parsed.error)

    const result = await verifyEmailTwoFactorAndRotateSession(session, parsed.data.code, ipHash)
    writeSessionCookie(event, result.rawToken, result.expiresAt)

    return {
      authenticated: true,
      twoFactorVerified: true,
      csrfToken: result.csrfToken,
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
