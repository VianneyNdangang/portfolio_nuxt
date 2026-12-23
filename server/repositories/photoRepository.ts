// Gère les requêtes SQL de la table site_photos (photos de Vianney).
// Permet de désigner la photo principale utilisée en hero et og:image.
import type { RowDataPacket } from 'mysql2/promise'
import type { PhotoSlot, SitePhoto } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface PhotoRow extends RowDataPacket {
  id: number
  filename: string
  alt_text: string
  slot: PhotoSlot
  is_primary: number
  width: number
  height: number
  sort_order: number
}

function mapPhoto(row: PhotoRow): SitePhoto {
  return {
    id: row.id,
    filename: row.filename,
    altText: row.alt_text,
    slot: row.slot,
    isPrimary: row.is_primary === 1,
    width: row.width,
    height: row.height,
    sortOrder: row.sort_order,
  }
}

export async function listSitePhotos(slot?: PhotoSlot): Promise<SitePhoto[]> {
  if (slot) {
    const rows = await queryRows<PhotoRow[]>(
      `SELECT id, filename, alt_text, slot, is_primary, width, height, sort_order
       FROM site_photos
       WHERE slot = ? AND is_active = 1
       ORDER BY is_primary DESC, sort_order ASC, id ASC`,
      [slot],
    )
    return rows.map(mapPhoto)
  }
  const rows = await queryRows<PhotoRow[]>(
    `SELECT id, filename, alt_text, slot, is_primary, width, height, sort_order
     FROM site_photos
     WHERE is_active = 1
     ORDER BY is_primary DESC, slot ASC, sort_order ASC, id ASC`,
  )
  return rows.map(mapPhoto)
}

export async function findSitePhotoById(id: number): Promise<SitePhoto | null> {
  const rows = await queryRows<PhotoRow[]>(
    `SELECT id, filename, alt_text, slot, is_primary, width, height, sort_order
     FROM site_photos WHERE id = ? LIMIT 1`,
    [id],
  )
  return rows[0] ? mapPhoto(rows[0]) : null
}

export async function insertSitePhoto(data: Omit<SitePhoto, 'id'>): Promise<number> {
  if (data.isPrimary) {
    await executeSql(`UPDATE site_photos SET is_primary = 0`)
  }
  const result = await executeSql(
    `INSERT INTO site_photos (filename, alt_text, slot, is_primary, width, height, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.filename, data.altText, data.slot, data.isPrimary ? 1 : 0, data.width, data.height, data.sortOrder],
  )
  return result.insertId
}

export async function updateSitePhotoMeta(
  id: number,
  data: { altText: string; slot: PhotoSlot; isPrimary: boolean; sortOrder: number },
): Promise<void> {
  if (data.isPrimary) {
    await executeSql(`UPDATE site_photos SET is_primary = 0`)
  }
  await executeSql(
    `UPDATE site_photos SET alt_text = ?, slot = ?, is_primary = ?, sort_order = ? WHERE id = ?`,
    [data.altText, data.slot, data.isPrimary ? 1 : 0, data.sortOrder, id],
  )
}

export async function deleteSitePhoto(id: number): Promise<void> {
  await executeSql(`UPDATE site_photos SET is_active = 0, is_primary = 0 WHERE id = ?`, [id])
}
