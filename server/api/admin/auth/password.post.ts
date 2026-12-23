import { readBody } from 'h3'
import { passwordChangeSchema } from '~~/shared/schemas/auth'
import { changeAdminPassword } from '../../../services/authService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error, zodToValidationError } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const raw = await readBody(event)
    const parsed = passwordChangeSchema.safeParse(raw)
    if (!parsed.success) throw zodToValidationError(parsed.error)
    await changeAdminPassword(session, parsed.data.currentPassword, parsed.data.newPassword, getDailyIpHash(event))
    return { ok: true, message: 'Mot de passe mis à jour.' }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
