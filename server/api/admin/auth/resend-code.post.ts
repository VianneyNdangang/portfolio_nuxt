import { resendEmailTwoFactorCode } from '../../../services/authService'
import { assertCsrf, requireSession } from '../../../utils/auth'
import { RateLimitError, toH3Error } from '../../../utils/errors'
import { checkRateLimit } from '../../../utils/rateLimit'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireSession(event)
    assertCsrf(event, session)

    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`otp-resend:${ipHash}`, 4, 10 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Patiente quelques minutes avant de demander un autre code.')
    }

    const result = await resendEmailTwoFactorCode(session, ipHash)
    return {
      ok: true,
      maskedEmail: result.maskedEmail,
      devFallback: result.devFallback,
      message: result.devFallback
        ? 'SMTP non configuré : un nouveau code a été écrit dans les logs du serveur.'
        : `Un nouveau code a été envoyé à ${result.maskedEmail}.`,
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
