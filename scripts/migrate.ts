import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import mysql from 'mysql2/promise'

async function runMigrations() {
  const dbName = process.env.NUXT_DB_NAME || 'portfolio_pro'
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DB_PORT || 3306),
    user: process.env.NUXT_DB_USER || 'root',
    password: process.env.NUXT_DB_PASSWORD || '',
    database: dbName,
    multipleStatements: true,
    charset: 'utf8mb4',
  })

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        filename VARCHAR(255) NOT NULL,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_schema_migrations_filename (filename)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `)

    const [appliedRows] = await connection.query<Array<mysql.RowDataPacket & { filename: string }>>(
      'SELECT filename FROM schema_migrations',
    )
    const applied = new Set(appliedRows.map((row) => row.filename))

    const migrationsDir = resolve(process.cwd(), 'database/migrations')
    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort()

    for (const file of files) {
      if (applied.has(file)) {
        process.stdout.write(`Déjà appliquée : ${file}\n`)
        continue
      }
      const sql = await readFile(join(migrationsDir, file), 'utf8')
      process.stdout.write(`Application de : ${file}...\n`)
      await connection.query(sql)
      await connection.execute('INSERT INTO schema_migrations (filename) VALUES (?)', [file])
    }

    process.stdout.write(`Migrations terminées sur la base "${dbName}".\n`)
  } finally {
    await connection.end()
  }
}

runMigrations().catch((err) => {
  console.error('Échec de la migration :', err instanceof Error ? err.message : err)
  process.exit(1)
})
