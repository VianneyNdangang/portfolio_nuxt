import { randomBytes } from 'node:crypto'
import * as OTPAuth from 'otpauth'
import QRCode from 'qrcode'
import { safeCompareHex, sha256Hex } from './crypto'

const ISSUER = 'Vianney Ndangang Portfolio'

export function generateTotpSecret(): string {
  const secret = new OTPAuth.Secret({ size: 20 })
  return secret.base32
}

export function buildTotpUri(secretBase32: string, accountEmail: string): string {
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    label: accountEmail,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  })
  return totp.toString()
}

export async function renderTotpQrSvg(uri: string): Promise<string> {
  return QRCode.toString(uri, {
    type: 'svg',
    margin: 1,
    color: {
      dark: '#0E0E0F',
      light: '#F2EFEA',
    },
  })
}

export function verifyTotpCode(secretBase32: string, token: string): boolean {
  const cleaned = token.replace(/\s+/g, '')
  if (!/^\d{6}$/.test(cleaned)) return false
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  })
  const delta = totp.validate({ token: cleaned, window: 1 })
  return delta !== null
}

export function generateBackupCodes(count = 8): { plain: string[]; hashed: string[] } {
  const plain: string[] = []
  const hashed: string[] = []
  for (let i = 0; i < count; i++) {
    const raw = randomBytes(5).toString('hex').toUpperCase()
    const formatted = `${raw.slice(0, 5)}-${raw.slice(5, 10)}`
    plain.push(formatted)
    hashed.push(sha256Hex(formatted))
  }
  return { plain, hashed }
}

export function consumeBackupCode(
  inputCode: string,
  hashedCodes: string[],
): { valid: boolean; remaining: string[] } {
  const normalized = inputCode.trim().toUpperCase()
  const candidateHash = sha256Hex(normalized)
  const index = hashedCodes.findIndex((stored) => safeCompareHex(stored, candidateHash))
  if (index === -1) {
    return { valid: false, remaining: hashedCodes }
  }
  const remaining = hashedCodes.filter((_, i) => i !== index)
  return { valid: true, remaining }
}
