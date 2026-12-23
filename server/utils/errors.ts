import type { H3Event } from 'h3'
import { createError, setResponseStatus } from 'h3'
import type { ZodError } from 'zod'
import { logger } from './logger'

export class AppError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly fields?: Record<string, string>

  constructor(statusCode: number, code: string, message: string, fields?: Record<string, string>) {
    super(message)
    this.name = this.constructor.name
    this.statusCode = statusCode
    this.code = code
    this.fields = fields
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Les données transmises ne sont pas valides.', fields?: Record<string, string>) {
    super(400, 'VALIDATION_ERROR', message, fields)
  }
}

export class AuthError extends AppError {
  constructor(message = 'Authentification requise.') {
    super(401, 'AUTH_ERROR', message)
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Accès refusé.') {
    super(403, 'FORBIDDEN', message)
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Ressource introuvable.') {
    super(404, 'NOT_FOUND', message)
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Cette ressource existe déjà.') {
    super(409, 'CONFLICT', message)
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Trop de requêtes. Patiente quelques instants avant de réessayer.') {
    super(429, 'RATE_LIMITED', message)
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Service temporairement indisponible.') {
    super(503, 'DATABASE_UNAVAILABLE', message)
  }
}

export function zodToValidationError(error: ZodError): ValidationError {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form'
    if (!fields[key]) {
      fields[key] = issue.message
    }
  }
  const firstMessage = error.issues[0]?.message || 'Les données transmises ne sont pas valides.'
  return new ValidationError(firstMessage, fields)
}

export function toH3Error(event: H3Event, err: unknown) {
  if (err instanceof AppError) {
    setResponseStatus(event, err.statusCode)
    return createError({
      statusCode: err.statusCode,
      statusMessage: err.code,
      message: err.message,
      data: {
        error: {
          code: err.code,
          message: err.message,
          ...(err.fields ? { fields: err.fields } : {}),
        },
      },
    })
  }
  logger.error('Erreur interne non gérée.', {
    route: event.path,
    method: event.method,
    error: err instanceof Error ? err.message : String(err),
  })
  setResponseStatus(event, 500)
  return createError({
    statusCode: 500,
    statusMessage: 'INTERNAL_ERROR',
    message: 'Une erreur interne est survenue.',
    data: {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Une erreur interne est survenue.',
      },
    },
  })
}
