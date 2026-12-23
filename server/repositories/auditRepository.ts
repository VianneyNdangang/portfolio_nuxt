// Enregistre et lit les événements sensibles dans la table audit_log.
// Aucune donnée secrète (mot de passe, jeton, IP brute) n'est stockée.
import type { RowDataPacket } from 'mysql2/promise'
import type { AuditLogEntry } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface AuditRow extends RowDataPacket {
  id: number
  user_id: number | null
  action: string
  entity_type: string | null
  entity_id: string | null
  meta_json: string | Record<string, unknown> | null
  created_at: Date
}

export interface CreateAuditInput {
  userId?: number | null
  action: string
  entityType?: string | null
  entityId?: string | number | null
  ipHash?: string | null
  meta?: Record<string, unknown> | null
}

export async function insertAuditLog(input: CreateAuditInput): Promise<void> {
  await executeSql(
    `INSERT INTO audit_log (user_id, action, entity_type, entity_id, ip_hash, meta_json)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.userId ?? null,
      input.action,
      input.entityType ?? null,
      input.entityId !== undefined && input.entityId !== null ? String(input.entityId) : null,
      input.ipHash ?? null,
      input.meta ? JSON.stringify(input.meta) : null,
    ],
  )
}

export async function listRecentAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200)
  const rows = await queryRows<AuditRow[]>(
    `SELECT id, user_id, action, entity_type, entity_id, meta_json, created_at
     FROM audit_log
     ORDER BY created_at DESC
     LIMIT ${safeLimit}`,
  )
  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    meta:
      typeof row.meta_json === 'string'
        ? (JSON.parse(row.meta_json) as Record<string, unknown>)
        : row.meta_json,
    createdAt: new Date(row.created_at).toISOString(),
  }))
}
