import { logoutSession } from '../../../services/authService'
import { assertCsrf, clearSessionCookie, requireSession } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireSession(event)
    assertCsrf(event, session)
    await logoutSession(session, getDailyIpHash(event))
    clearSessionCookie(event)
    return { ok: true }
  } catch (err) {
    clearSessionCookie(event)
    throw toH3Error(event, err)
  }
})
