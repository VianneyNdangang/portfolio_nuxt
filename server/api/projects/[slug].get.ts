import { getRouterParam } from 'h3'
import { getPublishedComments } from '../../services/interactionService'
import { getPublicProjectBySlug } from '../../services/projectService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug') || ''
    const project = await getPublicProjectBySlug(slug)
    const comments = await getPublishedComments(project.id)
    return { project, comments }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
