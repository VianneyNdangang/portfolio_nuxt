import 'dotenv/config'
import { cp, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import mysql from 'mysql2/promise'

function formatTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
}

async function runBackup() {
  const dbName = process.env.NUXT_DB_NAME || 'portfolio_pro'
  const backupRoot = resolve(process.cwd(), process.env.NUXT_BACKUP_DIR || 'backups')
  const stamp = formatTimestamp()
  const targetDir = join(backupRoot, `backup-${stamp}`)
  await mkdir(targetDir, { recursive: true })

  const connection = await mysql.createConnection({
    host: process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DB_PORT || 3306),
    user: process.env.NUXT_DB_USER || 'root',
    password: process.env.NUXT_DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
  })

  try {
    const [tables] = await connection.query<Array<mysql.RowDataPacket>>('SHOW TABLES')
    const key = `Tables_in_${dbName}`
    const dump: Record<string, unknown[]> = {}

    for (const row of tables) {
      const tableName = String(row[key] || Object.values(row)[0])
      const [rows] = await connection.query<Array<mysql.RowDataPacket>>(`SELECT * FROM \`${tableName}\``)
      dump[tableName] = rows
    }

    await writeFile(
      join(targetDir, `${dbName}.json`),
      JSON.stringify({ exportedAt: new Date().toISOString(), database: dbName, tables: dump }, null, 2),
      'utf8',
    )

    const uploadDir = resolve(process.cwd(), process.env.NUXT_UPLOAD_DIR || 'storage/uploads')
    try {
      await cp(uploadDir, join(targetDir, 'uploads'), { recursive: true })
    } catch {
      // Aucun fichier téléversé à copier pour le moment.
    }

    process.stdout.write(`Sauvegarde créée dans : ${targetDir}\n`)
  } finally {
    await connection.end()
  }
}

runBackup().catch((err) => {
  console.error('Échec de la sauvegarde :', err instanceof Error ? err.message : err)
  process.exit(1)
})
