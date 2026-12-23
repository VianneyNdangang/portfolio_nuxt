// Gère les commentaires, témoignages et messages de contact avec anti-spam.
// Aucun commentaire ni témoignage n'est visible avant validation explicite.
import {
  commentSubmitSchema,
  contactSubmitSchema,
  moderationActionSchema,
  testimonialSubmitSchema,
} from '~~/shared/schemas/interactions'
import type { AdminComment, ContactMessage, ModerationStatus, PublicComment, Testimonial } from '~~/shared/types'
import { insertAuditLog } from '../repositories/auditRepository'
import {
  countRecentCommentsByIp,
  deleteComment,
  insertComment,
  listAllComments,
  listPublishedCommentsByProject,
  updateCommentStatus,
} from '../repositories/commentRepository'
import {
  deleteMessage,
  insertMessage,
  listMessages,
  setMessageReadState,
} from '../repositories/messageRepository'
import { findProjectBySlug } from '../repositories/projectRepository'
import {
  deleteTestimonial,
  insertTestimonial,
  listAllTestimonials,
  listPublishedTestimonials,
  updateTestimonialStatus,
} from '../repositories/testimonialRepository'
import { NotFoundError, RateLimitError, ValidationError, zodToValidationError } from '../utils/errors'
import { cacheGetJson, cacheInvalidatePrefix, cacheSetJson } from '../utils/redis'
import { validateAntiSpam } from '../utils/request'

export async function getPublishedComments(projectId: number): Promise<PublicComment[]> {
  return listPublishedCommentsByProject(projectId)
}

export async function submitProjectComment(
  slug: string,
  rawInput: unknown,
  ipHash: string,
): Promise<{ id: number; status: 'pending' }> {
  const project = await findProjectBySlug(slug, true)
  if (!project) throw new NotFoundError('Projet introuvable.')

  const parsed = commentSubmitSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  if (!validateAntiSpam(parsed.data.website, parsed.data.startedAt, 2000)) {
    throw new ValidationError('Envoi refusé. Vérifie le formulaire et réessaie.')
  }

  const recentCount = await countRecentCommentsByIp(ipHash, 60)
  if (recentCount >= 5) {
    throw new RateLimitError('Trop de commentaires envoyés récemment. Réessaie plus tard.')
  }

  const id = await insertComment({
    projectId: project.id,
    authorName: parsed.data.authorName,
    authorEmail: parsed.data.authorEmail,
    body: parsed.data.body,
    ipHash,
  })
  return { id, status: 'pending' }
}

export async function getAdminComments(status?: ModerationStatus): Promise<AdminComment[]> {
  return listAllComments(status)
}

export async function moderateComment(
  id: number,
  rawInput: unknown,
  userId: number,
  ipHash: string,
): Promise<void> {
  const parsed = moderationActionSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await updateCommentStatus(id, parsed.data.status)
  await insertAuditLog({
    userId,
    action: `comment.${parsed.data.status}`,
    entityType: 'comment',
    entityId: id,
    ipHash,
  })
}

export async function removeComment(id: number, userId: number, ipHash: string): Promise<void> {
  await deleteComment(id)
  await insertAuditLog({ userId, action: 'comment.deleted', entityType: 'comment', entityId: id, ipHash })
}

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  const cached = await cacheGetJson<Testimonial[]>('testimonials:published')
  if (cached) return cached
  const rows = await listPublishedTestimonials()
  await cacheSetJson('testimonials:published', rows, 120)
  return rows
}

export async function submitTestimonial(
  rawInput: unknown,
  ipHash: string,
): Promise<{ id: number; status: 'pending' }> {
  const parsed = testimonialSubmitSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  if (!validateAntiSpam(parsed.data.website, parsed.data.startedAt, 2000)) {
    throw new ValidationError('Envoi refusé. Vérifie le formulaire et réessaie.')
  }

  const id = await insertTestimonial({
    authorName: parsed.data.authorName,
    authorRole: parsed.data.authorRole || null,
    rating: parsed.data.rating,
    body: parsed.data.body,
    ipHash,
  })
  return { id, status: 'pending' }
}

export async function getAdminTestimonials(status?: ModerationStatus): Promise<Testimonial[]> {
  return listAllTestimonials(status)
}

export async function moderateTestimonial(
  id: number,
  rawInput: unknown,
  userId: number,
  ipHash: string,
): Promise<void> {
  const parsed = moderationActionSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)
  await updateTestimonialStatus(id, parsed.data.status)
  await cacheInvalidatePrefix('testimonials:')
  await insertAuditLog({
    userId,
    action: `testimonial.${parsed.data.status}`,
    entityType: 'testimonial',
    entityId: id,
    ipHash,
  })
}

export async function removeTestimonial(id: number, userId: number, ipHash: string): Promise<void> {
  await deleteTestimonial(id)
  await cacheInvalidatePrefix('testimonials:')
  await insertAuditLog({
    userId,
    action: 'testimonial.deleted',
    entityType: 'testimonial',
    entityId: id,
    ipHash,
  })
}

export async function submitContactMessage(rawInput: unknown, ipHash: string): Promise<{ id: number }> {
  const parsed = contactSubmitSchema.safeParse(rawInput)
  if (!parsed.success) throw zodToValidationError(parsed.error)

  if (!validateAntiSpam(parsed.data.website, parsed.data.startedAt, 1500)) {
    throw new ValidationError('Envoi refusé. Vérifie le formulaire et réessaie.')
  }

  const id = await insertMessage({
    senderName: parsed.data.senderName,
    senderEmail: parsed.data.senderEmail,
    subject: parsed.data.subject,
    body: parsed.data.body,
    ipHash,
  })
  return { id }
}

export async function getAdminMessages(): Promise<ContactMessage[]> {
  return listMessages()
}

export async function markMessageRead(id: number, isRead: boolean): Promise<void> {
  await setMessageReadState(id, isRead)
}

export async function removeMessage(id: number, userId: number, ipHash: string): Promise<void> {
  await deleteMessage(id)
  await insertAuditLog({ userId, action: 'message.deleted', entityType: 'message', entityId: id, ipHash })
}
