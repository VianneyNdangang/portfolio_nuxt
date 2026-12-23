// Gère les requêtes SQL liées aux utilisateurs administrateurs.
// Toutes les requêtes utilisent des paramètres préparés.
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '../utils/db'

export interface UserRow extends RowDataPacket {
  id: number
  email: string
  name: string
  password_hash: string
  totp_secret_enc: string | null
  totp_enabled: number
  backup_codes_hash: string | string[] | null
  failed_login_attempts: number
  locked_until: Date | null
  last_login_at: Date | null
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await queryRows<UserRow[]>(
    `SELECT id, email, name, password_hash, totp_secret_enc, totp_enabled,
            backup_codes_hash, failed_login_attempts, locked_until, last_login_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email],
  )
  return rows[0] || null
}

export async function findUserById(id: number): Promise<UserRow | null> {
  const rows = await queryRows<UserRow[]>(
    `SELECT id, email, name, password_hash, totp_secret_enc, totp_enabled,
            backup_codes_hash, failed_login_attempts, locked_until, last_login_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id],
  )
  return rows[0] || null
}

export async function incrementFailedLogin(userId: number, lockUntil: Date | null): Promise<void> {
  await executeSql(
    `UPDATE users
     SET failed_login_attempts = failed_login_attempts + 1,
         locked_until = ?
     WHERE id = ?`,
    [lockUntil, userId],
  )
}

export async function resetLoginAttempts(userId: number): Promise<void> {
  await executeSql(
    `UPDATE users
     SET failed_login_attempts = 0,
         locked_until = NULL,
         last_login_at = NOW()
     WHERE id = ?`,
    [userId],
  )
}

export async function savePendingTotpSecret(userId: number, secretEnc: string): Promise<void> {
  await executeSql(
    `UPDATE users SET totp_secret_enc = ? WHERE id = ?`,
    [secretEnc, userId],
  )
}

export async function enableTotp(userId: number, backupCodesHashed: string[]): Promise<void> {
  await executeSql(
    `UPDATE users
     SET totp_enabled = 1,
         backup_codes_hash = ?
     WHERE id = ?`,
    [JSON.stringify(backupCodesHashed), userId],
  )
}

export async function updateBackupCodes(userId: number, backupCodesHashed: string[]): Promise<void> {
  await executeSql(
    `UPDATE users SET backup_codes_hash = ? WHERE id = ?`,
    [JSON.stringify(backupCodesHashed), userId],
  )
}

export async function updateUserPassword(userId: number, passwordHash: string): Promise<void> {
  await executeSql(
    `UPDATE users SET password_hash = ? WHERE id = ?`,
    [passwordHash, userId],
  )
}
