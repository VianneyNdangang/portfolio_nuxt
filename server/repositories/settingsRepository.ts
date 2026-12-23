// Lit et met à jour les paramètres éditables du site dans site_settings.
// Retourne une carte clé/valeur simple.
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '../utils/db'

interface SettingRow extends RowDataPacket {
  setting_key: string
  setting_value: string
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await queryRows<SettingRow[]>(
    `SELECT setting_key, setting_value FROM site_settings ORDER BY setting_key ASC`,
  )
  const map: Record<string, string> = {}
  for (const row of rows) {
    map[row.setting_key] = row.setting_value
  }
  return map
}

export async function upsertSettings(entries: Record<string, string>): Promise<void> {
  for (const [key, value] of Object.entries(entries)) {
    await executeSql(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, value],
    )
  }
}
