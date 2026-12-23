// Gère les liens privés chiffrés permettant de partager un accès temporaire.
// Seul le condensat SHA-256 du jeton d'URL est stocké en base.
import type { RowDataPacket } from 'mysql2/promise'
import type { PrivateLinkSummary } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface PrivateLinkRow extends RowDataPacket {
  id: number
  project_id: number | null
  project_title: string | null
  label: string
  payload_enc: string
  expires_at: Date
  max_views: number | null
  view_count: number
  revoked: number
  last_viewed_at: Date | null
  created_at: Date
}

export interface PrivateLinkRecord extends PrivateLinkSummary {
  payloadEnc: string
}

function mapSummary(row: PrivateLinkRow): PrivateLinkSummary {
  return {
    id: row.id,
    projectId: row.project_id,
    projectTitle: row.project_title,
    label: row.label,
    expiresAt: new Date(row.expires_at).toISOString(),
    maxViews: row.max_views,
    viewCount: row.view_count,
    revoked: row.revoked === 1,
    lastViewedAt: row.last_viewed_at ? new Date(row.last_viewed_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  }
}

export async function insertPrivateLink(data: {
  projectId: number | null
  label: string
  tokenHash: string
  payloadEnc: string
  expiresAt: Date
  maxViews: number | null
}): Promise<number> {
  const result = await executeSql(
    `INSERT INTO private_links (project_id, label, token_hash, payload_enc, expires_at, max_views)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [data.projectId, data.label, data.tokenHash, data.payloadEnc, data.expiresAt, data.maxViews],
  )
  return result.insertId
}

export async function listPrivateLinks(): Promise<PrivateLinkSummary[]> {
  const rows = await queryRows<PrivateLinkRow[]>(
    `SELECT l.id, l.project_id, p.title AS project_title, l.label, l.payload_enc,
            l.expires_at, l.max_views, l.view_count, l.revoked, l.last_viewed_at, l.created_at
     FROM private_links l
     LEFT JOIN projects p ON p.id = l.project_id
     WHERE l.is_active = 1
     ORDER BY l.created_at DESC`,
  )
  return rows.map(mapSummary)
}

export async function findPrivateLinkByTokenHash(tokenHash: string): Promise<PrivateLinkRecord | null> {
  const rows = await queryRows<PrivateLinkRow[]>(
    `SELECT l.id, l.project_id, p.title AS project_title, l.label, l.payload_enc,
            l.expires_at, l.max_views, l.view_count, l.revoked, l.last_viewed_at, l.created_at
     FROM private_links l
     LEFT JOIN projects p ON p.id = l.project_id
     WHERE l.token_hash = ? AND l.is_active = 1
     LIMIT 1`,
    [tokenHash],
  )
  const row = rows[0]
  if (!row) return null
  return {
    ...mapSummary(row),
    payloadEnc: row.payload_enc,
  }
}

export async function incrementPrivateLinkViews(id: number): Promise<void> {
  await executeSql(
    `UPDATE private_links SET view_count = view_count + 1, last_viewed_at = NOW() WHERE id = ?`,
    [id],
  )
}

export async function revokePrivateLink(id: number): Promise<void> {
  await executeSql(`UPDATE private_links SET revoked = 1 WHERE id = ?`, [id])
}

export async function deletePrivateLink(id: number): Promise<void> {
  await executeSql(`UPDATE private_links SET is_active = 0, revoked = 1 WHERE id = ?`, [id])
}
