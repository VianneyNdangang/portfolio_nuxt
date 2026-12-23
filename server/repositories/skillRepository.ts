// Gère les requêtes SQL de la table skills.
// Trie les compétences par catégorie et ordre d'affichage.
import type { RowDataPacket } from 'mysql2/promise'
import type { Skill, SkillCategory } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface SkillRow extends RowDataPacket {
  id: number
  category: SkillCategory
  name: string
  level: string | null
  sort_order: number
}

function mapSkill(row: SkillRow): Skill {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    level: row.level,
    sortOrder: row.sort_order,
  }
}

export async function listSkills(): Promise<Skill[]> {
  const rows = await queryRows<SkillRow[]>(
    `SELECT id, category, name, level, sort_order
     FROM skills
     WHERE is_active = 1
     ORDER BY category ASC, sort_order ASC, id ASC`,
  )
  return rows.map(mapSkill)
}

export async function findSkillById(id: number): Promise<Skill | null> {
  const rows = await queryRows<SkillRow[]>(
    `SELECT id, category, name, level, sort_order FROM skills WHERE id = ? LIMIT 1`,
    [id],
  )
  return rows[0] ? mapSkill(rows[0]) : null
}

export async function insertSkill(data: Omit<Skill, 'id'>): Promise<number> {
  const result = await executeSql(
    `INSERT INTO skills (category, name, level, sort_order) VALUES (?, ?, ?, ?)`,
    [data.category, data.name, data.level, data.sortOrder],
  )
  return result.insertId
}

export async function updateSkill(id: number, data: Omit<Skill, 'id'>): Promise<void> {
  await executeSql(
    `UPDATE skills SET category = ?, name = ?, level = ?, sort_order = ? WHERE id = ?`,
    [data.category, data.name, data.level, data.sortOrder, id],
  )
}

export async function deleteSkill(id: number): Promise<void> {
  await executeSql(`UPDATE skills SET is_active = 0 WHERE id = ?`, [id])
}
