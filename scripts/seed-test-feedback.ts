import 'dotenv/config'
import mysql from 'mysql2/promise'

// Script de TEST uniquement : insère des entrées marquées [TEST] pour vérifier le rendu
// des deux carousels de témoignages et de la section commentaires.
// À désactiver depuis /admin/temoignages et /admin/commentaires après vérification.

const TEST_TESTIMONIALS = [
  {
    authorName: '[TEST] Compte démo 1',
    authorRole: 'Client test',
    rating: 5,
    body: '[TEST] Échanges clairs du début à la fin. Le rendu est propre sur téléphone comme sur ordinateur.',
  },
  {
    authorName: '[TEST] Compte démo 2',
    authorRole: 'Chef de projet test',
    rating: 5,
    body: '[TEST] L’architecture de données et l’interface sont simples à prendre en main au quotidien.',
  },
  {
    authorName: '[TEST] Compte démo 3',
    authorRole: 'Partenaire test',
    rating: 4,
    body: '[TEST] Travail sérieux, bonne écoute et délais respectés sur le périmètre convenu.',
  },
  {
    authorName: '[TEST] Compte démo 4',
    authorRole: 'Utilisateur test',
    rating: 5,
    body: '[TEST] Le design reste sobre et lisible, sans surcharge inutile.',
  },
]

const TEST_COMMENTS = [
  {
    projectSlug: 'controle-des-depenses',
    authorName: '[TEST] Visiteur démo',
    authorEmail: 'test@example.invalid',
    body: '[TEST] Présentation claire du besoin et des choix techniques retenus.',
  },
  {
    projectSlug: 'gestion-de-stock-fifo',
    authorName: '[TEST] Visiteur démo 2',
    authorEmail: 'test2@example.invalid',
    body: '[TEST] Intéressant de voir la logique FIFO et la séparation des droits expliquées simplement.',
  },
]

async function run() {
  const dbName = process.env.NUXT_DB_NAME || 'portfolio_pro'
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DB_PORT || 3306),
    user: process.env.NUXT_DB_USER || 'root',
    password: process.env.NUXT_DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
  })

  try {
    for (const item of TEST_TESTIMONIALS) {
      const [existing] = await connection.execute<Array<mysql.RowDataPacket & { id: number }>>(
        'SELECT id FROM testimonials WHERE author_name = ? LIMIT 1',
        [item.authorName],
      )
      if (existing.length > 0) continue
      await connection.execute(
        `INSERT INTO testimonials (author_name, author_role, rating, body, status, is_active, moderated_at)
         VALUES (?, ?, ?, ?, 'published', 1, NOW())`,
        [item.authorName, item.authorRole, item.rating, item.body],
      )
    }

    for (const comment of TEST_COMMENTS) {
      const [proj] = await connection.execute<Array<mysql.RowDataPacket & { id: number }>>(
        'SELECT id FROM projects WHERE slug = ? LIMIT 1',
        [comment.projectSlug],
      )
      if (!proj[0]) continue
      const [existing] = await connection.execute<Array<mysql.RowDataPacket & { id: number }>>(
        'SELECT id FROM comments WHERE project_id = ? AND author_name = ? LIMIT 1',
        [proj[0].id, comment.authorName],
      )
      if (existing.length > 0) continue
      await connection.execute(
        `INSERT INTO comments (project_id, author_name, author_email, body, status, is_active, ip_hash, moderated_at)
         VALUES (?, ?, ?, ?, 'published', 1, REPEAT('0', 64), NOW())`,
        [proj[0].id, comment.authorName, comment.authorEmail, comment.body],
      )
    }

    process.stdout.write(`Données [TEST] insérées dans "${dbName}". Désactive-les depuis /admin après tes tests.\n`)
  } finally {
    await connection.end()
  }
}

run().catch((err) => {
  console.error('Échec :', err instanceof Error ? err.message : err)
  process.exit(1)
})
