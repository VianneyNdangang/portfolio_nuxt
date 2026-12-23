// Gère les requêtes SQL des commentaires rattachés aux projets.
// Les requêtes publiques filtrent strictement sur le statut published.
import type { RowDataPacket } from 'mysql2/promise'
import type { AdminComment, ModerationStatus, PublicComment } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface CommentRow extends RowDataPacket {
  id: number
  project_id: number
  author_name: string
  author_email: string
  body: string
  status: ModerationStatus
  created_at: Date
  moderated_at: Date | null
  project_title?: string
  project_slug?: string
}

export async function listPublishedCommentsByProject(projectId: number): Promise<PublicComment[]> {
  const rows = await queryRows<CommentRow[]>(
    `SELECT id, project_id, author_name, body, created_at
     FROM comments
     WHERE project_id = ? AND status = 'published' AND is_active = 1
     ORDER BY created_at DESC`,
    [projectId],
  )
  return rows.map((row) => ({
    id: row.id,
    projectId: row.project_id,
    authorName: row.author_name,
    body: row.body,
    createdAt: new Date(row.created_at).toISOString(),
  }))
}

export async function listAllComments(status?: ModerationStatus): Promise<AdminComment[]> {
  const where = status ? 'WHERE c.status = ?' : ''
  const params = status ? [status] : []
  const rows = await queryRows<CommentRow[]>(
    `SELECT c.id, c.project_id, c.author_name, c.author_email, c.body, c.status,
            c.created_at, c.moderated_at, p.title AS project_title, p.slug AS project_slug
     FROM comments c
     INNER JOIN projects p ON p.id = c.project_id
     ${where}
     ORDER BY c.created_at DESC`,
    params,
  )
  return rows.map((row) => ({
    id: row.id,
    projectId: row.project_id,
    authorName: row.author_name,
    authorEmail: row.author_email,
    body: row.body,
    status: row.status,
    projectTitle: row.project_title,
    projectSlug: row.project_slug,
    createdAt: new Date(row.created_at).toISOString(),
    moderatedAt: row.moderated_at ? new Date(row.moderated_at).toISOString() : null,
  }))
}

export async function insertComment(data: {
  projectId: number
  authorName: string
  authorEmail: string
  body: string
  ipHash: string
}): Promise<number> {
  const result = await executeSql(
    `INSERT INTO comments (project_id, author_name, author_email, body, status, ip_hash)
     VALUES (?, ?, ?, ?, 'pending', ?)`,
    [data.projectId, data.authorName, data.authorEmail, data.body, data.ipHash],
  )
  return result.insertId
}

export async function countRecentCommentsByIp(ipHash: string, minutes = 60): Promise<number> {
  const rows = await queryRows<Array<RowDataPacket & { total: number }>>(
    `SELECT COUNT(*) AS total
     FROM comments
     WHERE ip_hash = ? AND created_at >= DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
    [ipHash, minutes],
  )
  return Number(rows[0]?.total || 0)
}

export async function updateCommentStatus(id: number, status: ModerationStatus): Promise<void> {
  await executeSql(
    `UPDATE comments SET status = ?, moderated_at = NOW() WHERE id = ?`,
    [status, id],
  )
}

export async function deleteComment(id: number): Promise<void> {
  await executeSql(`UPDATE comments SET is_active = 0, status = 'rejected' WHERE id = ?`, [id])
}
