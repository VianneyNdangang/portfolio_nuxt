// Gère les requêtes SQL de la table experiences (parcours et formation).
// Aucune règle métier n'est présente dans ce fichier.
import type { RowDataPacket } from 'mysql2/promise'
import type { Experience, ExperienceKind } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface ExperienceRow extends RowDataPacket {
  id: number
  kind: ExperienceKind
  organization: string
  role_title: string
  period_label: string
  location: string | null
  summary: string
  sort_order: number
}

function mapExperience(row: ExperienceRow): Experience {
  return {
    id: row.id,
    kind: row.kind,
    organization: row.organization,
    roleTitle: row.role_title,
    periodLabel: row.period_label,
    location: row.location,
    summary: row.summary,
    sortOrder: row.sort_order,
  }
}

export async function listExperiences(): Promise<Experience[]> {
  const rows = await queryRows<ExperienceRow[]>(
    `SELECT id, kind, organization, role_title, period_label, location, summary, sort_order
     FROM experiences
     WHERE is_active = 1
     ORDER BY kind ASC, sort_order ASC, id ASC`,
  )
  return rows.map(mapExperience)
}

export async function insertExperience(data: Omit<Experience, 'id'>): Promise<number> {
  const result = await executeSql(
    `INSERT INTO experiences (kind, organization, role_title, period_label, location, summary, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.kind, data.organization, data.roleTitle, data.periodLabel, data.location, data.summary, data.sortOrder],
  )
  return result.insertId
}

export async function updateExperience(id: number, data: Omit<Experience, 'id'>): Promise<void> {
  await executeSql(
    `UPDATE experiences
     SET kind = ?, organization = ?, role_title = ?, period_label = ?, location = ?, summary = ?, sort_order = ?
     WHERE id = ?`,
    [
      data.kind,
      data.organization,
      data.roleTitle,
      data.periodLabel,
      data.location,
      data.summary,
      data.sortOrder,
      id,
    ],
  )
}

export async function deleteExperience(id: number): Promise<void> {
  await executeSql(`UPDATE experiences SET is_active = 0 WHERE id = ?`, [id])
}
