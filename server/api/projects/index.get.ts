import { getQuery } from 'h3'
import type { ProjectCategory } from '~~/shared/types'
import { getPublicProjects } from '../../services/projectService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const rawCat = String(query.category || '')
    const category: ProjectCategory | undefined =
      rawCat === 'dev' || rawCat === 'graphisme' ? rawCat : undefined
    const featured = query.featured === 'true'
    const projects = await getPublicProjects(category, featured)
    return { projects }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
