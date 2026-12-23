import 'dotenv/config'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { hash } from '@node-rs/argon2'
import mysql from 'mysql2/promise'

async function createAdmin() {
  const rl = readline.createInterface({ input, output })
  try {
    const emailArg = process.argv[2]
    const nameArg = process.argv[3]
    const passwordArg = process.argv[4]

    const email = (emailArg || (await rl.question('E-mail administrateur : '))).trim().toLowerCase()
    const name = (nameArg || (await rl.question('Nom affiché [Vianney Ndangang] : '))).trim() || 'Vianney Ndangang'
    const password = passwordArg || (await rl.question('Mot de passe (12 caractères min.) : '))

    if (!email.includes('@')) {
      throw new Error('Adresse e-mail invalide.')
    }
    if (password.length < 12) {
      throw new Error('Le mot de passe doit contenir au moins 12 caractères.')
    }

    const passwordHash = await hash(password, {
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    })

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
      const [existing] = await connection.execute<Array<mysql.RowDataPacket & { id: number }>>(
        'SELECT id FROM users LIMIT 1',
      )
      if (existing[0]) {
        await connection.execute(
          `UPDATE users
           SET email = ?, name = ?, password_hash = ?, failed_login_attempts = 0, locked_until = NULL
           WHERE id = ?`,
          [email, name, passwordHash, existing[0].id],
        )
        process.stdout.write(`Compte administrateur mis à jour (${email}).\n`)
      } else {
        await connection.execute(
          `INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)`,
          [email, name, passwordHash],
        )
        process.stdout.write(`Compte administrateur créé (${email}).\n`)
      }
      process.stdout.write('Active la double authentification TOTP lors de ta première connexion sur /admin/login.\n')
    } finally {
      await connection.end()
    }
  } finally {
    rl.close()
  }
}

createAdmin().catch((err) => {
  console.error('Erreur :', err instanceof Error ? err.message : err)
  process.exit(1)
})
