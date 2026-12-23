// Gère les requêtes SQL des témoignages clients et de leur modération.
// Seuls les témoignages publiés sont exposés sur le site public.
import type { RowDataPacket } from 'mysql2/promise'
import type { ModerationStatus, Testimonial } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface TestimonialRow extends RowDataPacket {
  id: number
  author_name: string
  author_role: string | null
  rating: number
  body: string
  status: ModerationStatus
  created_at: Date
  moderated_at: Date | null
}

function mapTestimonial(row: TestimonialRow): Testimonial {
  return {
    id: row.id,
    authorName: row.author_name,
    authorRole: row.author_role,
    rating: row.rating,
    body: row.body,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    moderatedAt: row.moderated_at ? new Date(row.moderated_at).toISOString() : null,
  }
}

export async function listPublishedTestimonials(): Promise<Testimonial[]> {
  const rows = await queryRows<TestimonialRow[]>(
    `SELECT id, author_name, author_role, rating, body, status, created_at, moderated_at
     FROM testimonials
     WHERE status = 'published' AND is_active = 1
     ORDER BY created_at DESC`,
  )
  return rows.map(mapTestimonial)
}

export async function listAllTestimonials(status?: ModerationStatus): Promise<Testimonial[]> {
  const where = status ? 'WHERE status = ?' : ''
  const params = status ? [status] : []
  const rows = await queryRows<TestimonialRow[]>(
    `SELECT id, author_name, author_role, rating, body, status, created_at, moderated_at
     FROM testimonials
     ${where}
     ORDER BY created_at DESC`,
    params,
  )
  return rows.map(mapTestimonial)
}

export async function insertTestimonial(data: {
  authorName: string
  authorRole: string | null
  rating: number
  body: string
  ipHash: string | null
}): Promise<number> {
  const result = await executeSql(
    `INSERT INTO testimonials (author_name, author_role, rating, body, status, ip_hash)
     VALUES (?, ?, ?, ?, 'pending', ?)`,
    [data.authorName, data.authorRole, data.rating, data.body, data.ipHash],
  )
  return result.insertId
}

export async function updateTestimonialStatus(id: number, status: ModerationStatus): Promise<void> {
  await executeSql(
    `UPDATE testimonials SET status = ?, moderated_at = NOW() WHERE id = ?`,
    [status, id],
  )
}

export async function deleteTestimonial(id: number): Promise<void> {
  await executeSql(`UPDATE testimonials SET is_active = 0, status = 'rejected' WHERE id = ?`, [id])
}
