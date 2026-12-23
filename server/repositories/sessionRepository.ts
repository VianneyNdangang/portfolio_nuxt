// Gère la persistance des sessions administrateur et des codes de confirmation e-mail.
// Seuls les condensats SHA-256 du jeton de session et du code 2FA sont conservés.
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '../utils/db'

interface SessionJoinRow extends RowDataPacket {
  id: number
  user_id: number
  email: string
  name: string
  csrf_token: string
  two_factor_verified: number
  totp_enabled: number
  expires_at: Date
}

interface SessionCodeRow extends RowDataPacket {
  two_factor_code_hash: string | null
  two_factor_expires_at: Date | null
  two_factor_attempts: number
}

export interface ActiveSessionRecord {
  id: number
  userId: number
  email: string
  name: string
  csrfToken: string
  twoFactorVerified: boolean
  totpEnabled: boolean
  expiresAt: Date
}

export async function createSession(
  userId: number,
  tokenHash: string,
  csrfToken: string,
  twoFactorVerified: boolean,
  expiresAt: Date,
  twoFactorCodeHash?: string | null,
  twoFactorExpiresAt?: Date | null,
): Promise<number> {
  const result = await executeSql(
    `INSERT INTO sessions (
       user_id, token_hash, csrf_token, two_factor_verified, expires_at,
       two_factor_code_hash, two_factor_expires_at, two_factor_attempts
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      userId,
      tokenHash,
      csrfToken,
      twoFactorVerified ? 1 : 0,
      expiresAt,
      twoFactorCodeHash ?? null,
      twoFactorExpiresAt ?? null,
    ],
  )
  return result.insertId
}

export async function findActiveSessionByTokenHash(
  tokenHash: string,
): Promise<ActiveSessionRecord | null> {
  const rows = await queryRows<SessionJoinRow[]>(
    `SELECT s.id, s.user_id, u.email, u.name, s.csrf_token, s.two_factor_verified,
            u.totp_enabled, s.expires_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  )
  const row = rows[0]
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    email: row.email,
    name: row.name,
    csrfToken: row.csrf_token,
    twoFactorVerified: row.two_factor_verified === 1,
    totpEnabled: row.totp_enabled === 1,
    expiresAt: row.expires_at,
  }
}

export async function setSessionTwoFactorCode(
  sessionId: number,
  codeHash: string,
  expiresAt: Date,
): Promise<void> {
  await executeSql(
    `UPDATE sessions
     SET two_factor_code_hash = ?, two_factor_expires_at = ?, two_factor_attempts = 0
     WHERE id = ?`,
    [codeHash, expiresAt, sessionId],
  )
}

export async function findSessionTwoFactorCode(sessionId: number): Promise<{
  codeHash: string | null
  expiresAt: Date | null
  attempts: number
} | null> {
  const rows = await queryRows<SessionCodeRow[]>(
    `SELECT two_factor_code_hash, two_factor_expires_at, two_factor_attempts
     FROM sessions
     WHERE id = ?
     LIMIT 1`,
    [sessionId],
  )
  const row = rows[0]
  if (!row) return null
  return {
    codeHash: row.two_factor_code_hash,
    expiresAt: row.two_factor_expires_at,
    attempts: row.two_factor_attempts,
  }
}

export async function incrementSessionTwoFactorAttempts(sessionId: number): Promise<void> {
  await executeSql(
    `UPDATE sessions SET two_factor_attempts = two_factor_attempts + 1 WHERE id = ?`,
    [sessionId],
  )
}

export async function markSessionTwoFactorVerified(
  sessionId: number,
  newTokenHash: string,
  newCsrfToken: string,
  expiresAt: Date,
): Promise<void> {
  await executeSql(
    `UPDATE sessions
     SET token_hash = ?,
         csrf_token = ?,
         two_factor_verified = 1,
         two_factor_code_hash = NULL,
         two_factor_expires_at = NULL,
         two_factor_attempts = 0,
         expires_at = ?,
         last_seen_at = NOW()
     WHERE id = ?`,
    [newTokenHash, newCsrfToken, expiresAt, sessionId],
  )
}

export async function touchSession(sessionId: number): Promise<void> {
  await executeSql(`UPDATE sessions SET last_seen_at = NOW() WHERE id = ?`, [sessionId])
}

export async function deleteSessionById(sessionId: number): Promise<void> {
  await executeSql(`DELETE FROM sessions WHERE id = ?`, [sessionId])
}

export async function deleteSessionsByUser(userId: number, exceptSessionId?: number): Promise<void> {
  if (exceptSessionId) {
    await executeSql(`DELETE FROM sessions WHERE user_id = ? AND id <> ?`, [userId, exceptSessionId])
    return
  }
  await executeSql(`DELETE FROM sessions WHERE user_id = ?`, [userId])
}

export async function purgeExpiredSessions(): Promise<void> {
  await executeSql(`DELETE FROM sessions WHERE expires_at <= NOW()`)
}
