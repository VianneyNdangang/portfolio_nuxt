import { getExperiences } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const experiences = await getExperiences()
    return { experiences }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
