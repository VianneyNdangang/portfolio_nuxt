import mysql, {
  type ExecuteValues,
  type Pool,
  type PoolConnection,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise'
import { DatabaseError } from './errors'
import { logger } from './logger'

let pool: Pool | null = null

export interface DbConfig {
  host: string
  port: number
  user: string
  password: string
  database: string
  connectionLimit: number
}

function resolveDbConfig(): DbConfig {
  const config = useRuntimeConfig()
  return {
    host: config.dbHost,
    port: Number(config.dbPort || 3306),
    user: config.dbUser,
    password: config.dbPassword,
    database: config.dbName,
    connectionLimit: Number(config.dbConnectionLimit || 10),
  }
}

export function getPool(customConfig?: DbConfig): Pool {
  if (pool) return pool
  const cfg = customConfig || resolveDbConfig()
  pool = mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    connectionLimit: cfg.connectionLimit,
    waitForConnections: true,
    queueLimit: 0,
    connectTimeout: 5000,
    charset: 'utf8mb4',
    timezone: 'Z',
    namedPlaceholders: false,
  })
  return pool
}

export async function closePool(): Promise<void> {
  if (!pool) return
  const current = pool
  pool = null
  await current.end()
  logger.info('Pool MySQL fermé proprement.')
}

export async function pingDatabase(): Promise<boolean> {
  try {
    const db = getPool()
    await db.query('SELECT 1')
    return true
  } catch (err) {
    logger.error('Échec de vérification de la connexion MySQL.', {
      error: err instanceof Error ? err.message : String(err),
    })
    return false
  }
}

export async function queryRows<T extends RowDataPacket[]>(
  sql: string,
  params: ExecuteValues = [],
  conn?: PoolConnection,
): Promise<T> {
  try {
    const executor = conn || getPool()
    const [rows] = await executor.execute<T>(sql, params)
    return rows
  } catch (err) {
    logger.error('Erreur SQL (lecture).', {
      error: err instanceof Error ? err.message : String(err),
    })
    throw new DatabaseError()
  }
}

export async function executeSql(
  sql: string,
  params: ExecuteValues = [],
  conn?: PoolConnection,
): Promise<ResultSetHeader> {
  try {
    const executor = conn || getPool()
    const [result] = await executor.execute<ResultSetHeader>(sql, params)
    return result
  } catch (err) {
    logger.error('Erreur SQL (écriture).', {
      error: err instanceof Error ? err.message : String(err),
    })
    throw new DatabaseError()
  }
}

export async function withTransaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await getPool().getConnection()
  try {
    await conn.beginTransaction()
    const result = await fn(conn)
    await conn.commit()
    return result
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}
