import type { H3Event } from 'h3'
import { getHeader, getRequestIP } from 'h3'
import type { DeviceType } from '~~/shared/types'
import { hashIpDaily } from './crypto'

const BOT_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|linkedinbot|whatsapp|telegrambot|pingdom|uptimerobot|lighthouse|headlesschrome|curl|wget|python-requests|go-http-client/i

export function getClientIp(event: H3Event): string {
  const forwarded = getHeader(event, 'x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return getRequestIP(event, { xForwardedFor: false }) || 'unknown'
}

export function getDailyIpHash(event: H3Event): string {
  const config = useRuntimeConfig()
  return hashIpDaily(getClientIp(event), config.ipSaltSecret || 'fallback-dev-secret-change-me')
}

export function isBotRequest(event: H3Event): boolean {
  const ua = getHeader(event, 'user-agent') || ''
  if (!ua || ua.length < 10) return true
  return BOT_PATTERN.test(ua)
}

export function detectDeviceType(event: H3Event): DeviceType {
  const ua = (getHeader(event, 'user-agent') || '').toLowerCase()
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) return 'mobile'
  if (/windows|macintosh|linux|x11|cros/.test(ua)) return 'desktop'
  return 'other'
}

export function extractReferrerHost(event: H3Event): string | null {
  const ref = getHeader(event, 'referer')
  if (!ref) return null
  try {
    const refUrl = new URL(ref)
    const host = getHeader(event, 'host') || ''
    if (refUrl.host === host) return null
    return refUrl.hostname.replace(/^www\./, '').slice(0, 191)
  } catch {
    return null
  }
}

export function extractCountryCode(event: H3Event): string | null {
  const candidate =
    getHeader(event, 'cf-ipcountry') ||
    getHeader(event, 'x-vercel-ip-country') ||
    getHeader(event, 'x-country-code') ||
    ''
  const normalized = candidate.trim().toUpperCase()
  if (/^[A-Z]{2}$/.test(normalized) && normalized !== 'XX') {
    return normalized
  }
  return null
}

export function validateAntiSpam(website: string | undefined, startedAt: number, minMs = 1500): boolean {
  if (website && website.trim().length > 0) return false
  const elapsed = Date.now() - startedAt
  if (!Number.isFinite(elapsed) || elapsed < minMs || elapsed > 24 * 60 * 60 * 1000) return false
  return true
}
