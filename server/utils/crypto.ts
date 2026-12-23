import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { hash, verify } from '@node-rs/argon2'

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS)
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password, ARGON2_OPTIONS)
  } catch {
    return false
  }
}

export function generateRandomToken(byteLength = 32): string {
  return randomBytes(byteLength).toString('base64url')
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

export function hashIpDaily(ip: string, secret: string, date: Date = new Date()): string {
  const day = date.toISOString().slice(0, 10)
  return createHmac('sha256', `${secret}:${day}`).update(ip || 'unknown', 'utf8').digest('hex')
}

export function safeCompareHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  try {
    return timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'))
  } catch {
    return false
  }
}

function parseKey(hexKey: string): Buffer {
  if (!/^[a-fA-F0-9]{64}$/.test(hexKey)) {
    throw new Error('Clé de chiffrement AES-256 invalide (64 caractères hexadécimaux attendus).')
  }
  return Buffer.from(hexKey, 'hex')
}

export function encryptText(plaintext: string, hexKey: string): string {
  const key = parseKey(hexKey)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`
}

export function decryptText(ciphertext: string, hexKey: string): string {
  const parts = ciphertext.split('.')
  if (parts.length !== 3) {
    throw new Error('Format de donnée chiffrée invalide.')
  }
  const [ivB64, tagB64, dataB64] = parts
  const key = parseKey(hexKey)
  const iv = Buffer.from(ivB64!, 'base64url')
  const tag = Buffer.from(tagB64!, 'base64url')
  const encrypted = Buffer.from(dataB64!, 'base64url')
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8')
}
