import { describe, expect, it } from 'vitest'
import {
  decryptText,
  encryptText,
  hashIpDaily,
  hashPassword,
  safeCompareHex,
  sha256Hex,
  verifyPassword,
} from '../../server/utils/crypto'
import { consumeBackupCode, generateBackupCodes, generateTotpSecret, verifyTotpCode } from '../../server/utils/totp'

const TEST_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'

describe('crypto utils', () => {
  it('hashes and verifies passwords with Argon2id', async () => {
    const hashed = await hashPassword('MotDePasseSolide!2026')
    expect(hashed).toContain('$argon2id$')
    expect(await verifyPassword(hashed, 'MotDePasseSolide!2026')).toBe(true)
    expect(await verifyPassword(hashed, 'MauvaisMotDePasse')).toBe(false)
  })

  it('encrypts and decrypts payloads with AES-256-GCM', () => {
    const secret = JSON.stringify({ demoUrl: 'https://exemple.test', username: 'demo' })
    const encrypted = encryptText(secret, TEST_KEY)
    expect(encrypted).not.toContain('demo')
    expect(decryptText(encrypted, TEST_KEY)).toBe(secret)
  })

  it('hashes IP addresses deterministically per day only', () => {
    const day1 = new Date('2026-03-01T10:00:00Z')
    const day2 = new Date('2026-03-02T10:00:00Z')
    const h1 = hashIpDaily('192.0.2.10', 'secret-salt-value-at-least-32-chars', day1)
    const h1Again = hashIpDaily('192.0.2.10', 'secret-salt-value-at-least-32-chars', day1)
    const h2 = hashIpDaily('192.0.2.10', 'secret-salt-value-at-least-32-chars', day2)
    expect(h1).toBe(h1Again)
    expect(h1).not.toBe(h2)
    expect(safeCompareHex(sha256Hex('abc'), sha256Hex('abc'))).toBe(true)
  })
})

describe('totp and backup codes', () => {
  it('generates a base32 secret and rejects malformed tokens', () => {
    const secret = generateTotpSecret()
    expect(secret.length).toBeGreaterThan(16)
    expect(verifyTotpCode(secret, 'abc')).toBe(false)
    expect(verifyTotpCode(secret, '12345')).toBe(false)
  })

  it('consumes each backup code only once', () => {
    const { plain, hashed } = generateBackupCodes(4)
    expect(plain).toHaveLength(4)
    const first = consumeBackupCode(plain[0]!, hashed)
    expect(first.valid).toBe(true)
    expect(first.remaining).toHaveLength(3)
    const second = consumeBackupCode(plain[0]!, first.remaining)
    expect(second.valid).toBe(false)
  })
})
