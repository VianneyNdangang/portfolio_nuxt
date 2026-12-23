import { resendEmailTwoFactorCode } from '../../../services/authService'
import { assertCsrf, requireSession } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireSession(event)
    assertCsrf(event, session)
    const result = await resendEmailTwoFactorCode(session, getDailyIpHash(event))
    return result
  } catch (err) {
    throw toH3Error(event, err)
  }
})
