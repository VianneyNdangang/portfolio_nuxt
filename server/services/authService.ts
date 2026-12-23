// Orchestre l'authentification administrateur, le blocage temporaire et la 2FA par code e-mail.
// Enregistre chaque événement critique dans audit_log sans jamais journaliser de secret.
import { randomInt } from 'node:crypto'
import { insertAuditLog } from '../repositories/auditRepository'
import {
  createSession,
  deleteSessionById,
  deleteSessionsByUser,
  findSessionTwoFactorCode,
  incrementSessionTwoFactorAttempts,
  markSessionTwoFactorVerified,
  purgeExpiredSessions,
  setSessionTwoFactorCode,
} from '../repositories/sessionRepository'
import {
  findUserByEmail,
  findUserById,
  incrementFailedLogin,
  resetLoginAttempts,
  updateUserPassword,
} from '../repositories/userRepository'
import type { AuthenticatedContext } from '../utils/auth'
import { SESSION_TTL_MS } from '../utils/auth'
import {
  generateRandomToken,
  hashPassword,
  safeCompareHex,
  sha256Hex,
  verifyPassword,
} from '../utils/crypto'
import { AuthError, ForbiddenError } from '../utils/errors'
import { maskEmail, sendTwoFactorCodeEmail } from '../utils/mailer'

const MAX_FAILED_ATTEMPTS = 5
const LOCK_DURATION_MS = 15 * 60 * 1000
const EMAIL_CODE_TTL_MINUTES = 10
const MAX_CODE_ATTEMPTS = 5

function generateSixDigitCode(): string {
  return String(randomInt(100000, 1000000))
}

export async function loginWithPassword(
  email: string,
  password: string,
  ipHash: string,
): Promise<{
  rawToken: string
  csrfToken: string
  expiresAt: Date
  maskedEmail: string
  devFallback: boolean
  user: { id: number; email: string; name: string }
}> {
  await purgeExpiredSessions()
  const user = await findUserByEmail(email.toLowerCase())

  if (!user) {
    await insertAuditLog({ action: 'auth.login_failed', ipHash, meta: { reason: 'unknown_user' } })
    throw new AuthError('Identifiants invalides.')
  }

  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    await insertAuditLog({ userId: user.id, action: 'auth.login_blocked', ipHash })
    throw new ForbiddenError('Compte temporairement bloqué après plusieurs tentatives infructueuses.')
  }

  const validPassword = await verifyPassword(user.password_hash, password)
  if (!validPassword) {
    const nextCount = user.failed_login_attempts + 1
    const lockUntil = nextCount >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION_MS) : null
    await incrementFailedLogin(user.id, lockUntil)
    await insertAuditLog({
      userId: user.id,
      action: 'auth.login_failed',
      ipHash,
      meta: { attempts: nextCount, locked: Boolean(lockUntil) },
    })
    throw new AuthError('Identifiants invalides.')
  }

  await resetLoginAttempts(user.id)

  const rawToken = generateRandomToken(32)
  const csrfToken = generateRandomToken(32)
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  const otpCode = generateSixDigitCode()
  const otpExpiresAt = new Date(Date.now() + EMAIL_CODE_TTL_MINUTES * 60 * 1000)

  await createSession(
    user.id,
    sha256Hex(rawToken),
    csrfToken,
    false,
    expiresAt,
    sha256Hex(otpCode),
    otpExpiresAt,
  )

  const mailResult = await sendTwoFactorCodeEmail(user.email, otpCode, EMAIL_CODE_TTL_MINUTES)
  await insertAuditLog({
    userId: user.id,
    action: 'auth.email_otp_sent',
    ipHash,
    meta: { delivered: mailResult.delivered, devFallback: mailResult.devFallback },
  })

  return {
    rawToken,
    csrfToken,
    expiresAt,
    maskedEmail: maskEmail(user.email),
    devFallback: mailResult.devFallback,
    user: { id: user.id, email: user.email, name: user.name },
  }
}

export async function resendEmailTwoFactorCode(
  session: AuthenticatedContext,
  ipHash: string,
): Promise<{ maskedEmail: string; devFallback: boolean }> {
  const user = await findUserById(session.userId)
  if (!user) throw new AuthError()

  const otpCode = generateSixDigitCode()
  const otpExpiresAt = new Date(Date.now() + EMAIL_CODE_TTL_MINUTES * 60 * 1000)

  await setSessionTwoFactorCode(session.sessionId, sha256Hex(otpCode), otpExpiresAt)
  const mailResult = await sendTwoFactorCodeEmail(user.email, otpCode, EMAIL_CODE_TTL_MINUTES)

  await insertAuditLog({
    userId: user.id,
    action: 'auth.email_otp_resent',
    ipHash,
    meta: { delivered: mailResult.delivered, devFallback: mailResult.devFallback },
  })

  return {
    maskedEmail: maskEmail(user.email),
    devFallback: mailResult.devFallback,
  }
}

export async function verifyEmailTwoFactorAndRotateSession(
  session: AuthenticatedContext,
  code: string,
  ipHash: string,
): Promise<{
  rawToken: string
  csrfToken: string
  expiresAt: Date
}> {
  const cleaned = code.replace(/\s+/g, '')
  if (!/^\d{6}$/.test(cleaned)) {
    throw new AuthError('Saisis le code à 6 chiffres reçu par e-mail.')
  }

  const record = await findSessionTwoFactorCode(session.sessionId)
  if (!record || !record.codeHash || !record.expiresAt) {
    throw new AuthError('Aucun code actif. Demande un nouveau code.')
  }

  if (record.attempts >= MAX_CODE_ATTEMPTS) {
    throw new ForbiddenError('Trop de codes erronés. Reconnecte-toi pour recevoir un nouveau code.')
  }

  if (new Date(record.expiresAt).getTime() <= Date.now()) {
    throw new AuthError('Ce code a expiré. Clique sur « Renvoyer un code ».')
  }

  const candidateHash = sha256Hex(cleaned)
  if (!safeCompareHex(candidateHash, record.codeHash)) {
    await incrementSessionTwoFactorAttempts(session.sessionId)
    await insertAuditLog({ userId: session.userId, action: 'auth.email_otp_failed', ipHash })
    throw new AuthError('Code de confirmation invalide.')
  }

  const rawToken = generateRandomToken(32)
  const csrfToken = generateRandomToken(32)
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)

  await markSessionTwoFactorVerified(session.sessionId, sha256Hex(rawToken), csrfToken, expiresAt)
  await insertAuditLog({ userId: session.userId, action: 'auth.login_complete', ipHash })

  return { rawToken, csrfToken, expiresAt }
}

export async function logoutSession(session: AuthenticatedContext, ipHash: string): Promise<void> {
  await deleteSessionById(session.sessionId)
  await insertAuditLog({ userId: session.userId, action: 'auth.logout', ipHash })
}

export async function changeAdminPassword(
  session: AuthenticatedContext,
  currentPassword: string,
  newPassword: string,
  ipHash: string,
): Promise<void> {
  const user = await findUserById(session.userId)
  if (!user) throw new AuthError()

  const ok = await verifyPassword(user.password_hash, currentPassword)
  if (!ok) {
    throw new AuthError('Le mot de passe actuel est incorrect.')
  }

  const nextHash = await hashPassword(newPassword)
  await updateUserPassword(user.id, nextHash)
  await deleteSessionsByUser(user.id, session.sessionId)
  await insertAuditLog({ userId: user.id, action: 'auth.password_changed', ipHash })
}
