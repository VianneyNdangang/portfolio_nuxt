import { getSitePhotos } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const photos = await getSitePhotos()
    return { photos }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
