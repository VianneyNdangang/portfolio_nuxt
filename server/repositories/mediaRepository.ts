// Gère le stockage et la lecture des images WebP dans la table media_blobs.
// Permet de servir les médias sur tous les appareils sans dépendre du disque local.
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '../utils/db'

interface MediaBlobRow extends RowDataPacket {
  filename: string
  mime_type: string
  data: Buffer
  width: number
  height: number
  size_bytes: number
}

export interface StoredMediaBlob {
  filename: string
  mimeType: string
  data: Buffer
  width: number
  height: number
  sizeBytes: number
}

export async function upsertMediaBlob(blob: StoredMediaBlob): Promise<void> {
  await executeSql(
    `INSERT INTO media_blobs (filename, mime_type, data, width, height, size_bytes)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       mime_type = VALUES(mime_type),
       data = VALUES(data),
       width = VALUES(width),
       height = VALUES(height),
       size_bytes = VALUES(size_bytes)`,
    [blob.filename, blob.mimeType, blob.data, blob.width, blob.height, blob.sizeBytes],
  )
}

export async function findMediaBlobByFilename(filename: string): Promise<StoredMediaBlob | null> {
  const rows = await queryRows<MediaBlobRow[]>(
    `SELECT filename, mime_type, data, width, height, size_bytes
     FROM media_blobs
     WHERE filename = ?
     LIMIT 1`,
    [filename],
  )
  const row = rows[0]
  if (!row) return null
  return {
    filename: row.filename,
    mimeType: row.mime_type,
    data: row.data,
    width: row.width,
    height: row.height,
    sizeBytes: row.size_bytes,
  }
}
