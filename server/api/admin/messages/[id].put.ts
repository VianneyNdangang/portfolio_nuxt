import { getRouterParam, readBody } from 'h3'
import { markMessageRead } from '../../../services/interactionService'
import { requireAdmin } from '../../../utils/auth'
import { ValidationError, toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event, true)
    const id = Number(getRouterParam(event, 'id'))
    if (!Number.isInteger(id) || id <= 0) throw new ValidationError('Identifiant invalide.')
    const body = (await readBody(event)) as { isRead?: boolean }
    await markMessageRead(id, Boolean(body?.isRead))
    return { ok: true }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
