import { getAdminMessages } from '../../../services/interactionService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const messages = await getAdminMessages()
    return { messages }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
