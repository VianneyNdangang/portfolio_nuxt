import { getPublicProjects } from '../../services/projectService'

export default defineEventHandler(async () => {
  try {
    const projects = await getPublicProjects()
    return projects.flatMap((project) => [
      {
        loc: `/projets/${project.slug}`,
        lastmod: project.updatedAt,
      },
      {
        loc: `/en/projets/${project.slug}`,
        lastmod: project.updatedAt,
      },
    ])
  } catch {
    return []
  }
})
