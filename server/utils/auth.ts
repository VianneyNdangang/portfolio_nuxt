import type { H3Event } from 'h3'
import { deleteCookie, getCookie, getHeader, setCookie } from 'h3'
import { sha256Hex, safeCompareHex } from './crypto'
import { AuthError, ForbiddenError } from './errors'

export const SESSION_COOKIE_NAME = 'vn_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30
export const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000

export interface AuthenticatedContext {
  sessionId: number
  userId: number
  email: string
  name: string
  csrfToken: string
  twoFactorVerified: boolean
  totpEnabled: boolean
}

export function readSessionTokenHash(event: H3Event): string | null {
  const raw = getCookie(event, SESSION_COOKIE_NAME)
  if (!raw || raw.length < 24) return null
  return sha256Hex(raw)
}

export function writeSessionCookie(event: H3Event, rawToken: string, expiresAt: Date): void {
  const config = useRuntimeConfig()
  setCookie(event, SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: Boolean(config.cookieSecure),
    sameSite: 'strict',
    path: '/',
    expires: expiresAt,
    maxAge: SESSION_TTL_SECONDS,
  })
}

export function clearSessionCookie(event: H3Event): void {
  const config = useRuntimeConfig()
  deleteCookie(event, SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: Boolean(config.cookieSecure),
    sameSite: 'strict',
    path: '/',
  })
}

export function assertCsrf(event: H3Event, session: AuthenticatedContext): void {
  const headerToken = getHeader(event, 'x-csrf-token') || ''
  if (!headerToken || !safeCompareHex(headerToken, session.csrfToken)) {
    throw new ForbiddenError('Jeton CSRF invalide ou manquant.')
  }
}

export function requireSession(event: H3Event): AuthenticatedContext {
  const session = event.context.adminSession as AuthenticatedContext | undefined
  if (!session) {
    throw new AuthError('Session expirée ou inexistante.')
  }
  return session
}

export function requireAdmin(event: H3Event, checkCsrf = false): AuthenticatedContext {
  const session = requireSession(event)
  if (!session.twoFactorVerified) {
    throw new AuthError('Vérification en deux étapes requise.')
  }
  if (checkCsrf && !['GET', 'HEAD', 'OPTIONS'].includes(event.method)) {
    assertCsrf(event, session)
  }
  return session
}
