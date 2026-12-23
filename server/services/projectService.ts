// Porte les règles métier autour des projets et de leurs visuels.
// Valide les données avec zod avant de déléguer au repository.
import { projectSchema } from '~~/shared/schemas/projects'
import type { Project, ProjectCategory, ProjectImage } from '~~/shared/types'
import { insertAuditLog } from '../repositories/auditRepository'
import {
  deleteProject,
  deleteProjectImage,
  findProjectById,
  findProjectBySlug,
  findProjectImageById,
  insertProject,
  insertProjectImage,
  listProjects,
  updateProject,
} from '../repositories/projectRepository'
import { ConflictError, NotFoundError, zodToValidationError } from '../utils/errors'
import { cacheGetJson, cacheInvalidatePrefix, cacheSetJson } from '../utils/redis'

export async function getPublicProjects(category?: ProjectCategory, featuredOnly = false): Promise<Project[]> {
  const cacheKey = `projects:public:${category || 'all'}:${featuredOnly ? 'featured' : 'all'}`
  const cached = await cacheGetJson<Project[]>(cacheKey)
  if (cached) return cached
  const rows = await listProjects({ status: 'published', category, featuredOnly })
  await cacheSetJson(cacheKey, rows, 120)
  return rows
}

export async function getPublicProjectBySlug(slug: string): Promise<Project> {
  const cacheKey = `projects:public:slug:${slug}`
  const cached = await cacheGetJson<Project>(cacheKey)
  if (cached) return cached
  const project = await findProjectBySlug(slug, true)
  if (!project) {
    throw new NotFoundError('Ce projet est introuvable.')
  }
  await cacheSetJson(cacheKey, project, 120)
  return project
}

export async function getAdminProjects(): Promise<Project[]> {
  return listProjects()
}

export async function getAdminProjectById(id: number): Promise<Project> {
  const project = await findProjectById(id)
  if (!project) throw new NotFoundError('Projet introuvable.')
  return project
}

export async function createProject(rawInput: unknown, userId: number, ipHash: string): Promise<Project> {
  const parsed = projectSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  const existing = await findProjectBySlug(parsed.data.slug, false)
  if (existing) {
    throw new ConflictError('Un projet utilise déjà ce slug.')
  }

  const nowIso = parsed.data.status === 'published' ? new Date().toISOString() : null
  const id = await insertProject({
    ...parsed.data,
    demoUrl: parsed.data.demoUrl || null,
    repoUrl: parsed.data.repoUrl || null,
    yearLabel: parsed.data.yearLabel || null,
    publishedAt: nowIso,
  })

  await insertAuditLog({
    userId,
    action: 'project.created',
    entityType: 'project',
    entityId: id,
    ipHash,
    meta: { slug: parsed.data.slug, status: parsed.data.status },
  })
  await cacheInvalidatePrefix('projects:public:')

  return getAdminProjectById(id)
}

export async function editProject(
  id: number,
  rawInput: unknown,
  userId: number,
  ipHash: string,
): Promise<Project> {
  const current = await findProjectById(id)
  if (!current) throw new NotFoundError('Projet introuvable.')

  const parsed = projectSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  if (parsed.data.slug !== current.slug) {
    const conflict = await findProjectBySlug(parsed.data.slug, false)
    if (conflict) throw new ConflictError('Un autre projet utilise déjà ce slug.')
  }

  const publishedAt =
    parsed.data.status === 'published'
      ? current.publishedAt || new Date().toISOString()
      : null

  await updateProject(id, {
    ...parsed.data,
    demoUrl: parsed.data.demoUrl || null,
    repoUrl: parsed.data.repoUrl || null,
    yearLabel: parsed.data.yearLabel || null,
    publishedAt,
  })

  await insertAuditLog({
    userId,
    action: 'project.updated',
    entityType: 'project',
    entityId: id,
    ipHash,
    meta: { slug: parsed.data.slug, status: parsed.data.status },
  })
  await cacheInvalidatePrefix('projects:public:')

  return getAdminProjectById(id)
}

export async function removeProject(id: number, userId: number, ipHash: string): Promise<void> {
  const current = await findProjectById(id)
  if (!current) throw new NotFoundError('Projet introuvable.')

  await deleteProject(id)
  await cacheInvalidatePrefix('projects:public:')
  await insertAuditLog({
    userId,
    action: 'project.deactivated',
    entityType: 'project',
    entityId: id,
    ipHash,
    meta: { slug: current.slug },
  })
}

export async function addProjectImage(
  projectId: number,
  data: Omit<ProjectImage, 'id' | 'projectId'>,
  userId: number,
  ipHash: string,
): Promise<number> {
  const project = await findProjectById(projectId)
  if (!project) throw new NotFoundError('Projet introuvable.')

  const id = await insertProjectImage({ ...data, projectId })
  await insertAuditLog({
    userId,
    action: 'project_image.added',
    entityType: 'project_image',
    entityId: id,
    ipHash,
    meta: { projectId },
  })
  return id
}

export async function removeProjectImage(imageId: number, userId: number, ipHash: string): Promise<void> {
  const image = await findProjectImageById(imageId)
  if (!image) throw new NotFoundError('Image introuvable.')

  await deleteProjectImage(imageId)
  await insertAuditLog({
    userId,
    action: 'project_image.deactivated',
    entityType: 'project_image',
    entityId: imageId,
    ipHash,
    meta: { projectId: image.projectId },
  })
}
