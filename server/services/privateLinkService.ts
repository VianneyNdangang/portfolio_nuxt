// Gère la création, la révocation et la consultation des liens d'accès privés.
// Les identifiants de démonstration sont chiffrés avec AES-256-GCM en base.
import { privateLinkCreateSchema } from '~~/shared/schemas/interactions'
import type { PrivateLinkPayload, PrivateLinkSummary } from '~~/shared/types'
import { insertAuditLog } from '../repositories/auditRepository'
import {
  deletePrivateLink,
  findPrivateLinkByTokenHash,
  incrementPrivateLinkViews,
  insertPrivateLink,
  listPrivateLinks,
  revokePrivateLink,
} from '../repositories/privateLinkRepository'
import { decryptText, encryptText, generateRandomToken, sha256Hex } from '../utils/crypto'
import { NotFoundError, zodToValidationError } from '../utils/errors'

export async function getAdminPrivateLinks(): Promise<PrivateLinkSummary[]> {
  return listPrivateLinks()
}

export async function createPrivateLink(
  rawInput: unknown,
  encryptionKey: string,
  userId: number,
  ipHash: string,
): Promise<{ id: number; rawToken: string; expiresAt: string }> {
  const parsed = privateLinkCreateSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  const rawToken = generateRandomToken(24)
  const tokenHash = sha256Hex(rawToken)
  const expiresAt = new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000)

  const payload: PrivateLinkPayload = {
    demoUrl: parsed.data.demoUrl || undefined,
    username: parsed.data.username || undefined,
    password: parsed.data.password || undefined,
    notes: parsed.data.notes || undefined,
  }
  const payloadEnc = encryptText(JSON.stringify(payload), encryptionKey)

  const id = await insertPrivateLink({
    projectId: parsed.data.projectId ?? null,
    label: parsed.data.label,
    tokenHash,
    payloadEnc,
    expiresAt,
    maxViews: parsed.data.maxViews ?? null,
  })

  await insertAuditLog({
    userId,
    action: 'private_link.created',
    entityType: 'private_link',
    entityId: id,
    ipHash,
    meta: { label: parsed.data.label, expiresAt: expiresAt.toISOString() },
  })

  return { id, rawToken, expiresAt: expiresAt.toISOString() }
}

export async function resolvePrivateLink(
  rawToken: string,
  encryptionKey: string,
): Promise<{
  label: string
  projectTitle: string | null
  expiresAt: string
  payload: PrivateLinkPayload
}> {
  if (!rawToken || rawToken.length < 16) {
    throw new NotFoundError('Ce lien d’accès est invalide ou a expiré.')
  }

  const record = await findPrivateLinkByTokenHash(sha256Hex(rawToken))
  if (!record || record.revoked) {
    throw new NotFoundError('Ce lien d’accès est invalide ou a expiré.')
  }
  if (new Date(record.expiresAt).getTime() <= Date.now()) {
    throw new NotFoundError('Ce lien d’accès a expiré.')
  }
  if (record.maxViews !== null && record.viewCount >= record.maxViews) {
    throw new NotFoundError('Ce lien a atteint sa limite de consultations.')
  }

  const decrypted = decryptText(record.payloadEnc, encryptionKey)
  const payload = JSON.parse(decrypted) as PrivateLinkPayload

  await incrementPrivateLinkViews(record.id)

  return {
    label: record.label,
    projectTitle: record.projectTitle ?? null,
    expiresAt: record.expiresAt,
    payload,
  }
}

export async function revokeAdminPrivateLink(id: number, userId: number, ipHash: string): Promise<void> {
  await revokePrivateLink(id)
  await insertAuditLog({
    userId,
    action: 'private_link.revoked',
    entityType: 'private_link',
    entityId: id,
    ipHash,
  })
}

export async function removeAdminPrivateLink(id: number, userId: number, ipHash: string): Promise<void> {
  await deletePrivateLink(id)
  await insertAuditLog({
    userId,
    action: 'private_link.deleted',
    entityType: 'private_link',
    entityId: id,
    ipHash,
  })
}
