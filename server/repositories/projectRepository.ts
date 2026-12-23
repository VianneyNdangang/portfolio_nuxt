// Gère les requêtes SQL des projets et de leurs images associées.
// Ne contient aucune règle métier ni vérification de permission.
import type { RowDataPacket } from 'mysql2/promise'
import type { Project, ProjectCategory, ProjectImage, ProjectStatus } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface ProjectRow extends RowDataPacket {
  id: number
  slug: string
  title: string
  subtitle: string
  category: ProjectCategory
  context_text: string
  role_text: string
  description: string
  result_text: string
  stack_json: string | string[] | null
  demo_url: string | null
  repo_url: string | null
  status: ProjectStatus
  featured: number
  sort_order: number
  year_label: string | null
  published_at: Date | null
  created_at: Date
  updated_at: Date
}

interface ProjectImageRow extends RowDataPacket {
  id: number
  project_id: number
  filename: string
  alt_text: string
  caption: string | null
  width: number
  height: number
  is_cover: number
  sort_order: number
}

function mapImage(row: ProjectImageRow): ProjectImage {
  return {
    id: row.id,
    projectId: row.project_id,
    filename: row.filename,
    altText: row.alt_text,
    caption: row.caption,
    width: row.width,
    height: row.height,
    isCover: row.is_cover === 1,
    sortOrder: row.sort_order,
  }
}

function mapProject(row: ProjectRow): Project {
  const stack = Array.isArray(row.stack_json)
    ? row.stack_json
    : typeof row.stack_json === 'string' && row.stack_json.length > 0
      ? (JSON.parse(row.stack_json) as string[])
      : []

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    contextText: row.context_text,
    roleText: row.role_text,
    description: row.description,
    resultText: row.result_text,
    stack,
    demoUrl: row.demo_url,
    repoUrl: row.repo_url,
    status: row.status,
    featured: row.featured === 1,
    sortOrder: row.sort_order,
    yearLabel: row.year_label,
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

export async function listProjects(filters: {
  status?: ProjectStatus
  category?: ProjectCategory
  featuredOnly?: boolean
} = {}): Promise<Project[]> {
  const where: string[] = []
  const params: Array<string | number> = []
  if (filters.status) {
    where.push('status = ?')
    params.push(filters.status)
    where.push('is_active = 1')
  }
  if (filters.category) {
    where.push('category = ?')
    params.push(filters.category)
  }
  if (filters.featuredOnly) {
    where.push('featured = 1')
  }
  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
  const rows = await queryRows<ProjectRow[]>(
    `SELECT * FROM projects ${whereClause} ORDER BY sort_order ASC, id DESC`,
    params,
  )
  const projects = rows.map(mapProject)
  if (projects.length === 0) return []

  const ids = projects.map((p) => p.id)
  const placeholders = ids.map(() => '?').join(',')
  const imageRows = await queryRows<ProjectImageRow[]>(
    `SELECT id, project_id, filename, alt_text, caption, width, height, is_cover, sort_order
     FROM project_images
     WHERE project_id IN (${placeholders}) AND is_active = 1
     ORDER BY is_cover DESC, sort_order ASC, id ASC`,
    ids,
  )
  const byProject = new Map<number, ProjectImage[]>()
  for (const row of imageRows) {
    const mapped = mapImage(row)
    const list = byProject.get(mapped.projectId) || []
    list.push(mapped)
    byProject.set(mapped.projectId, list)
  }
  return projects.map((p) => {
    const images = byProject.get(p.id) || []
    return {
      ...p,
      images,
      coverImage: images.find((img) => img.isCover) || images[0] || null,
    }
  })
}

export async function findProjectBySlug(slug: string, onlyPublished = false): Promise<Project | null> {
  const sql = onlyPublished
    ? `SELECT * FROM projects WHERE slug = ? AND status = 'published' AND is_active = 1 LIMIT 1`
    : `SELECT * FROM projects WHERE slug = ? LIMIT 1`
  const rows = await queryRows<ProjectRow[]>(sql, [slug])
  if (!rows[0]) return null
  const project = mapProject(rows[0])
  const images = await listProjectImages(project.id)
  return { ...project, images, coverImage: images.find((i) => i.isCover) || images[0] || null }
}

export async function findProjectById(id: number): Promise<Project | null> {
  const rows = await queryRows<ProjectRow[]>(`SELECT * FROM projects WHERE id = ? LIMIT 1`, [id])
  if (!rows[0]) return null
  const project = mapProject(rows[0])
  const images = await listProjectImages(project.id)
  return { ...project, images, coverImage: images.find((i) => i.isCover) || images[0] || null }
}

export async function insertProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'images' | 'coverImage'>): Promise<number> {
  const result = await executeSql(
    `INSERT INTO projects (
      slug, title, subtitle, category, context_text, role_text, description,
      result_text, stack_json, demo_url, repo_url, status, featured, sort_order,
      year_label, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.slug,
      data.title,
      data.subtitle,
      data.category,
      data.contextText,
      data.roleText,
      data.description,
      data.resultText,
      JSON.stringify(data.stack),
      data.demoUrl,
      data.repoUrl,
      data.status,
      data.featured ? 1 : 0,
      data.sortOrder,
      data.yearLabel,
      data.publishedAt ? new Date(data.publishedAt) : null,
    ],
  )
  return result.insertId
}

export async function updateProject(id: number, data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'images' | 'coverImage'>): Promise<void> {
  await executeSql(
    `UPDATE projects
     SET slug = ?, title = ?, subtitle = ?, category = ?, context_text = ?,
         role_text = ?, description = ?, result_text = ?, stack_json = ?,
         demo_url = ?, repo_url = ?, status = ?, featured = ?, sort_order = ?,
         year_label = ?, published_at = ?
     WHERE id = ?`,
    [
      data.slug,
      data.title,
      data.subtitle,
      data.category,
      data.contextText,
      data.roleText,
      data.description,
      data.resultText,
      JSON.stringify(data.stack),
      data.demoUrl,
      data.repoUrl,
      data.status,
      data.featured ? 1 : 0,
      data.sortOrder,
      data.yearLabel,
      data.publishedAt ? new Date(data.publishedAt) : null,
      id,
    ],
  )
}

export async function deleteProject(id: number): Promise<void> {
  await executeSql(`UPDATE projects SET is_active = 0, status = 'draft' WHERE id = ?`, [id])
}

export async function listProjectImages(projectId: number): Promise<ProjectImage[]> {
  const rows = await queryRows<ProjectImageRow[]>(
    `SELECT id, project_id, filename, alt_text, caption, width, height, is_cover, sort_order
     FROM project_images
     WHERE project_id = ? AND is_active = 1
     ORDER BY is_cover DESC, sort_order ASC, id ASC`,
    [projectId],
  )
  return rows.map(mapImage)
}

export async function insertProjectImage(data: Omit<ProjectImage, 'id'>): Promise<number> {
  if (data.isCover) {
    await executeSql(`UPDATE project_images SET is_cover = 0 WHERE project_id = ?`, [data.projectId])
  }
  const result = await executeSql(
    `INSERT INTO project_images (project_id, filename, alt_text, caption, width, height, is_cover, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.projectId,
      data.filename,
      data.altText,
      data.caption,
      data.width,
      data.height,
      data.isCover ? 1 : 0,
      data.sortOrder,
    ],
  )
  return result.insertId
}

export async function findProjectImageById(id: number): Promise<ProjectImage | null> {
  const rows = await queryRows<ProjectImageRow[]>(
    `SELECT id, project_id, filename, alt_text, caption, width, height, is_cover, sort_order
     FROM project_images WHERE id = ? LIMIT 1`,
    [id],
  )
  return rows[0] ? mapImage(rows[0]) : null
}

export async function deleteProjectImage(id: number): Promise<void> {
  await executeSql(`UPDATE project_images SET is_active = 0 WHERE id = ?`, [id])
}
