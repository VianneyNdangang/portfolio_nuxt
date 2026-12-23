import { getRouterParam, readBody } from 'h3'
import { editProject } from '../../../services/projectService'
import { requireAdmin } from '../../../utils/auth'
import { ValidationError, toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const id = Number(getRouterParam(event, 'id'))
    if (!Number.isInteger(id) || id <= 0) throw new ValidationError('Identifiant invalide.')
    const body = await readBody(event)
    const project = await editProject(id, body, session.userId, getDailyIpHash(event))
    return { project }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
