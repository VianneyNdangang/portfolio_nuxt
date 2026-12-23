import { getPublicSettings } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const settings = await getPublicSettings()
    return { settings }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
