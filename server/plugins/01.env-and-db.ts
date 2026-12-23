import { validateEnv } from '../utils/env'
import { closePool, pingDatabase } from '../utils/db'
import { closeRedis, pingRedis } from '../utils/redis'
import { logger } from '../utils/logger'

export default defineNitroPlugin(async (nitroApp) => {
  const isBuildPhase = process.env.NUXT_BUILD === 'true' || process.argv.includes('build')
  if (isBuildPhase) return

  const env = validateEnv(process.env)
  logger.info('Environnement validé.', { env: env.NUXT_APP_ENV, dbName: env.NUXT_DB_NAME })

  const dbOk = await pingDatabase()
  if (dbOk) {
    logger.info('Connexion MySQL opérationnelle.')
  } else {
    logger.warn('MySQL est actuellement inaccessible. Les pages afficheront une erreur propre.')
  }

  const redisStatus = await pingRedis()
  logger.info('État du cache Redis.', { redis: redisStatus })

  nitroApp.hooks.hook('close', async () => {
    await Promise.all([closePool(), closeRedis()])
  })
})
