import { pingDatabase } from '../utils/db'
import { pingRedis } from '../utils/redis'

export default defineEventHandler(async (event) => {
  const [dbHealthy, redisStatus] = await Promise.all([pingDatabase(), pingRedis()])
  if (!dbHealthy) {
    setResponseStatus(event, 503)
  }
  return {
    status: dbHealthy ? 'ok' : 'degraded',
    database: dbHealthy ? 'connected' : 'unavailable',
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  }
})
