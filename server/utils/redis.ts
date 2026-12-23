import Redis from 'ioredis'
import { logger } from './logger'

let client: Redis | null = null
let unavailableLogged = false

function resolveRedisConfig(): { enabled: boolean; url: string } {
  const config = useRuntimeConfig()
  return {
    enabled: Boolean(config.redisEnabled),
    url: config.redisUrl || 'redis://127.0.0.1:6379',
  }
}

export function getRedisClient(): Redis | null {
  const cfg = resolveRedisConfig()
  if (!cfg.enabled) return null
  if (client) return client

  client = new Redis(cfg.url, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 2000,
    retryStrategy(times) {
      if (times > 3) return null
      return Math.min(times * 400, 1500)
    },
  })

  client.on('error', (err) => {
    if (!unavailableLogged) {
      unavailableLogged = true
      logger.warn('Redis indisponible : le cache est désactivé temporairement.', {
        error: err instanceof Error ? err.message : String(err),
      })
    }
  })

  client.on('ready', () => {
    unavailableLogged = false
    logger.info('Connexion Redis opérationnelle.')
  })

  return client
}

export async function cacheGetJson<T>(key: string): Promise<T | null> {
  const redis = getRedisClient()
  if (!redis || redis.status !== 'ready') return null
  try {
    const raw = await redis.get(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export async function cacheSetJson(key: string, value: unknown, ttlSeconds = 120): Promise<void> {
  const redis = getRedisClient()
  if (!redis || redis.status !== 'ready') return
  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds)
  } catch {
    // Le cache ne doit jamais bloquer une requête métier.
  }
}

export async function cacheInvalidatePrefix(prefix: string): Promise<void> {
  const redis = getRedisClient()
  if (!redis || redis.status !== 'ready') return
  try {
    const keys = await redis.keys(`${prefix}*`)
    if (keys.length > 0) {
      await redis.del(...keys)
    }
  } catch {
    // Ignoré si Redis est temporairement indisponible.
  }
}

export async function pingRedis(): Promise<'connected' | 'unavailable' | 'disabled'> {
  const cfg = resolveRedisConfig()
  if (!cfg.enabled) return 'disabled'
  const redis = getRedisClient()
  if (!redis) return 'disabled'
  try {
    const pong = await redis.ping()
    return pong === 'PONG' ? 'connected' : 'unavailable'
  } catch {
    return 'unavailable'
  }
}

export async function closeRedis(): Promise<void> {
  if (!client) return
  const current = client
  client = null
  try {
    await current.quit()
  } catch {
    current.disconnect()
  }
  logger.info('Connexion Redis fermée proprement.')
}
