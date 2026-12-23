import type { H3Event } from 'h3'

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const levelOrder: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
}

const sensitiveKeys = new Set([
  'password',
  'passwordHash',
  'token',
  'secret',
  'csrfToken',
  'authorization',
  'cookie',
  'totpSecret',
  'email',
  'ip',
  'senderEmail',
  'authorEmail',
])

function redact(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) return value
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1))
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      result[key] = sensitiveKeys.has(key) ? '[masque]' : redact(entry, depth + 1)
    }
    return result
  }
  return value
}

function writeLog(level: LogLevel, message: string, context: Record<string, unknown> = {}) {
  const configured = (process.env.LOG_LEVEL || 'info') as LogLevel
  const threshold = levelOrder[configured] ?? levelOrder.info
  if (levelOrder[level] < threshold) return

  const payload = JSON.stringify({
    level,
    time: new Date().toISOString(),
    message,
    ...((redact(context) as Record<string, unknown>) || {}),
  })

  if (level === 'error') {
    console.error(payload)
  } else if (level === 'warn') {
    console.warn(payload)
  } else {
    console.warn(payload)
  }
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) => writeLog('debug', message, context),
  info: (message: string, context?: Record<string, unknown>) => writeLog('info', message, context),
  warn: (message: string, context?: Record<string, unknown>) => writeLog('warn', message, context),
  error: (message: string, context?: Record<string, unknown>) => writeLog('error', message, context),
}

export function getRequestLogContext(event: H3Event): Record<string, unknown> {
  return {
    requestId: event.context.requestId || null,
    method: event.method,
    route: event.path,
  }
}
