import { readBody } from 'h3'
import { createProject } from '../../../services/projectService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const body = await readBody(event)
    const project = await createProject(body, session.userId, getDailyIpHash(event))
    return { project }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
