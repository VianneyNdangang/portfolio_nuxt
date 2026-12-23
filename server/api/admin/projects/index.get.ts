import { getAdminProjects } from '../../../services/projectService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const projects = await getAdminProjects()
    return { projects }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
