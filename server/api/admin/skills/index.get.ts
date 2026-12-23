import { getSkills } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const skills = await getSkills()
    return { skills }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
