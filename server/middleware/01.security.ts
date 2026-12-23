import { randomUUID } from 'node:crypto'
import { setResponseHeaders } from 'h3'

export default defineEventHandler((event) => {
  event.context.requestId = randomUUID()

  const isProd = process.env.NUXT_APP_ENV === 'production'
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  const headers: Record<string, string> = {
    'X-Request-Id': event.context.requestId,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': cspDirectives,
  }

  if (isProd) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload'
  }

  setResponseHeaders(event, headers)
})
