import { getAdminPrivateLinks } from '../../../services/privateLinkService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const links = await getAdminPrivateLinks()
    return { links }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
