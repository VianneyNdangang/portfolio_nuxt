// Centralise les règles métier des compétences, expériences, photos et paramètres.
// Assure la validation zod et la journalisation des modifications admin.
import { experienceSchema, settingsSchema, skillSchema } from '~~/shared/schemas/content'
import { sitePhotoMetaSchema } from '~~/shared/schemas/projects'
import type { Experience, PhotoSlot, SitePhoto, SiteSettingsMap, Skill } from '~~/shared/types'
import { insertAuditLog } from '../repositories/auditRepository'
import {
  deleteExperience,
  insertExperience,
  listExperiences,
  updateExperience,
} from '../repositories/experienceRepository'
import {
  deleteSitePhoto,
  findSitePhotoById,
  insertSitePhoto,
  listSitePhotos,
  updateSitePhotoMeta,
} from '../repositories/photoRepository'
import { getAllSettings, upsertSettings } from '../repositories/settingsRepository'
import {
  deleteSkill,
  findSkillById,
  insertSkill,
  listSkills,
  updateSkill,
} from '../repositories/skillRepository'
import { NotFoundError, zodToValidationError } from '../utils/errors'
import { cacheGetJson, cacheInvalidatePrefix, cacheSetJson } from '../utils/redis'

export const DEFAULT_SETTINGS: SiteSettingsMap = {
  siteTitle: 'Vianney Ndangang',
  tagline: 'Développeur web fullstack et graphiste à Douala',
  location: 'Douala, Cameroun',
  contactEmail: '',
  contactPhone: '',
  whatsappNumber: '',
  githubUrl: '',
  linkedinUrl: '',
  availabilityNote: 'Disponible pour de nouvelles missions web et identité visuelle.',
  legalName: 'Vianney Ndangang',
  legalAddress: 'Douala, Cameroun',
  hostingProvider: 'À renseigner dans l’administration',
}

export async function getPublicSettings(): Promise<SiteSettingsMap> {
  const cached = await cacheGetJson<SiteSettingsMap>('content:settings')
  if (cached) return cached
  const stored = await getAllSettings()
  const merged = { ...DEFAULT_SETTINGS, ...stored }
  await cacheSetJson('content:settings', merged, 300)
  return merged
}

export async function saveSettings(rawInput: unknown, userId: number, ipHash: string): Promise<SiteSettingsMap> {
  const parsed = settingsSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await upsertSettings(parsed.data)
  await cacheInvalidatePrefix('content:')
  await insertAuditLog({
    userId,
    action: 'settings.updated',
    entityType: 'site_settings',
    ipHash,
    meta: { keys: Object.keys(parsed.data) },
  })
  return getPublicSettings()
}

export async function getSkills(): Promise<Skill[]> {
  const cached = await cacheGetJson<Skill[]>('content:skills')
  if (cached) return cached
  const rows = await listSkills()
  await cacheSetJson('content:skills', rows, 300)
  return rows
}

export async function createSkill(rawInput: unknown, userId: number, ipHash: string): Promise<number> {
  const parsed = skillSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  const id = await insertSkill({
    category: parsed.data.category,
    name: parsed.data.name,
    level: parsed.data.level || null,
    sortOrder: parsed.data.sortOrder,
  })
  await cacheInvalidatePrefix('content:')
  await insertAuditLog({ userId, action: 'skill.created', entityType: 'skill', entityId: id, ipHash })
  return id
}

export async function editSkill(id: number, rawInput: unknown, userId: number, ipHash: string): Promise<void> {
  const existing = await findSkillById(id)
  if (!existing) throw new NotFoundError('Compétence introuvable.')
  const parsed = skillSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await updateSkill(id, {
    category: parsed.data.category,
    name: parsed.data.name,
    level: parsed.data.level || null,
    sortOrder: parsed.data.sortOrder,
  })
  await insertAuditLog({ userId, action: 'skill.updated', entityType: 'skill', entityId: id, ipHash })
}

export async function removeSkill(id: number, userId: number, ipHash: string): Promise<void> {
  await deleteSkill(id)
  await cacheInvalidatePrefix('content:')
  await insertAuditLog({ userId, action: 'skill.deleted', entityType: 'skill', entityId: id, ipHash })
}

export async function getExperiences(): Promise<Experience[]> {
  const cached = await cacheGetJson<Experience[]>('content:experiences')
  if (cached) return cached
  const rows = await listExperiences()
  await cacheSetJson('content:experiences', rows, 300)
  return rows
}

export async function createExperience(rawInput: unknown, userId: number, ipHash: string): Promise<number> {
  const parsed = experienceSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  const id = await insertExperience({
    ...parsed.data,
    location: parsed.data.location || null,
  })
  await insertAuditLog({ userId, action: 'experience.created', entityType: 'experience', entityId: id, ipHash })
  return id
}

export async function editExperience(id: number, rawInput: unknown, userId: number, ipHash: string): Promise<void> {
  const parsed = experienceSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await updateExperience(id, {
    ...parsed.data,
    location: parsed.data.location || null,
  })
  await insertAuditLog({ userId, action: 'experience.updated', entityType: 'experience', entityId: id, ipHash })
}

export async function removeExperience(id: number, userId: number, ipHash: string): Promise<void> {
  await deleteExperience(id)
  await insertAuditLog({ userId, action: 'experience.deleted', entityType: 'experience', entityId: id, ipHash })
}

export async function getSitePhotos(slot?: PhotoSlot): Promise<SitePhoto[]> {
  const key = `content:photos:${slot || 'all'}`
  const cached = await cacheGetJson<SitePhoto[]>(key)
  if (cached) return cached
  const rows = await listSitePhotos(slot)
  await cacheSetJson(key, rows, 300)
  return rows
}

export async function createSitePhoto(
  data: Omit<SitePhoto, 'id'>,
  userId: number,
  ipHash: string,
): Promise<number> {
  const id = await insertSitePhoto(data)
  await insertAuditLog({ userId, action: 'photo.uploaded', entityType: 'site_photo', entityId: id, ipHash, meta: { slot: data.slot, isPrimary: data.isPrimary } })
  await cacheInvalidatePrefix('content:')
  return id
}

export async function updateSitePhoto(
  id: number,
  rawInput: unknown,
  userId: number,
  ipHash: string,
): Promise<void> {
  const existing = await findSitePhotoById(id)
  if (!existing) throw new NotFoundError('Photo introuvable.')
  const parsed = sitePhotoMetaSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await updateSitePhotoMeta(id, parsed.data)
  await insertAuditLog({ userId, action: 'photo.updated', entityType: 'site_photo', entityId: id, ipHash })
}

export async function removeSitePhoto(id: number, userId: number, ipHash: string): Promise<void> {
  const existing = await findSitePhotoById(id)
  if (!existing) throw new NotFoundError('Photo introuvable.')
  await deleteSitePhoto(id)
  await cacheInvalidatePrefix('content:')
  await insertAuditLog({ userId, action: 'photo.deactivated', entityType: 'site_photo', entityId: id, ipHash })
}
