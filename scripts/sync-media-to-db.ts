import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import mysql from 'mysql2/promise'
import sharp from 'sharp'

// Transfère les images WebP locales de storage/uploads/ vers la table MySQL media_blobs
// pour qu'elles s'affichent sur tous les appareils et après chaque déploiement.

async function syncMediaToDb() {
  const dbName = process.env.NUXT_DB_NAME || 'portfolio_pro'
  const uploadDir = resolve(process.cwd(), process.env.NUXT_UPLOAD_DIR || 'storage/uploads')
  const files = (await readdir(uploadDir)).filter((name) => name.endsWith('.webp'))

  if (files.length === 0) {
    process.stdout.write('Aucun fichier .webp trouvé dans storage/uploads/.\n')
    return
  }

  const connection = await mysql.createConnection({
    host: process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DB_PORT || 3306),
    user: process.env.NUXT_DB_USER || 'root',
    password: process.env.NUXT_DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
  })

  try {
    for (const filename of files) {
      const fullPath = join(uploadDir, filename)
      const data = await readFile(fullPath)
      const meta = await sharp(data).metadata()

      await connection.execute(
        `INSERT INTO media_blobs (filename, mime_type, data, width, height, size_bytes)
         VALUES (?, 'image/webp', ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           data = VALUES(data),
           width = VALUES(width),
           height = VALUES(height),
           size_bytes = VALUES(size_bytes)`,
        [filename, data, meta.width || 0, meta.height || 0, data.byteLength],
      )

      process.stdout.write(`Synchronisée : ${filename} (${Math.round(data.byteLength / 1024)} Ko)\n`)
    }
    process.stdout.write(`Terminé : ${files.length} image(s) enregistrée(s) dans "${dbName}.media_blobs".\n`)
  } finally {
    await connection.end()
  }
}

syncMediaToDb().catch((err) => {
  console.error('Échec de la synchronisation :', err instanceof Error ? err.message : err)
  process.exit(1)
})
