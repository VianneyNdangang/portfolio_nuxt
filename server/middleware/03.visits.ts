import { recordPageVisit } from '../services/analyticsService'
import {
  detectDeviceType,
  extractCountryCode,
  extractReferrerHost,
  getDailyIpHash,
  isBotRequest,
} from '../utils/request'

const IGNORED_PREFIXES = ['/api/', '/_nuxt/', '/__sitemap__/', '/admin', '/en/admin', '/acces/', '/en/acces/']
const STATIC_EXT_RE = /\.(css|js|mjs|map|svg|png|jpg|jpeg|webp|avif|woff2?|ico|txt|xml|json)$/i

export default defineEventHandler((event) => {
  if (event.method !== 'GET') return
  const path = event.path.split('?')[0] || '/'

  if (IGNORED_PREFIXES.some((prefix) => path.startsWith(prefix))) return
  if (STATIC_EXT_RE.test(path)) return
  if (event.context.adminSession) return
  if (isBotRequest(event)) return

  const projectMatch = path.match(/^(?:\/en)?\/projets\/([^/]+)$/)
  const projectSlug = projectMatch ? decodeURIComponent(projectMatch[1]!) : null

  const payload = {
    visitorHash: getDailyIpHash(event),
    path: path.slice(0, 255),
    projectSlug,
    referrerHost: extractReferrerHost(event),
    countryCode: extractCountryCode(event),
    deviceType: detectDeviceType(event),
  }

  void recordPageVisit(payload).catch(() => {
    // Le suivi statistique ne doit jamais bloquer l'affichage d'une page publique.
  })
})
