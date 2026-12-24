import { z } from 'zod'

export const commentSubmitSchema = z.object({
  authorName: z.string().trim().min(2, 'Indique ton nom.').max(120),
  authorEmail: z.string().trim().email('Adresse e-mail invalide.').max(191),
  body: z
    .string()
    .trim()
    .min(10, 'Ce message est trop court (10 caractères minimum).')
    .max(2000, 'Ce message est trop long.'),
  website: z.string().max(200).optional().default(''),
  startedAt: z.number().int().positive(),
})

export const testimonialSubmitSchema = z.object({
  authorName: z.string().trim().min(2, 'Indique ton nom.').max(120),
  authorRole: z.string().trim().max(160).optional().default(''),
  rating: z.number().int().min(1, 'Choisis une note entre 1 et 5.').max(5),
  body: z
    .string()
    .trim()
    .min(15, 'Le témoignage est trop court (15 caractères minimum).')
    .max(220, 'Le témoignage est limité à 220 caractères.'),
  inviteToken: z.string().trim().max(128).optional(),
  website: z.string().max(200).optional().default(''),
  startedAt: z.number().int().positive(),
})

export const contactSubmitSchema = z.object({
  senderName: z.string().trim().min(2, 'Indique ton nom.').max(120),
  senderEmail: z.string().trim().email('Adresse e-mail invalide.').max(191),
  subject: z.string().trim().min(3, 'Précise le sujet.').max(180),
  body: z
    .string()
    .trim()
    .min(15, 'Ce message est trop court (15 caractères minimum).')
    .max(4000, 'Ce message est trop long.'),
  website: z.string().max(200).optional().default(''),
  startedAt: z.number().int().positive(),
})

export const moderationActionSchema = z.object({
  status: z.enum(['pending', 'published', 'rejected']),
})

export const privateLinkCreateSchema = z.object({
  projectId: z.number().int().positive().nullable().optional(),
  label: z.string().trim().min(2, 'Donne un libellé clair au lien.').max(160),
  expiresInDays: z.number().int().min(1).max(365).default(14),
  maxViews: z.number().int().min(1).max(500).nullable().optional(),
  demoUrl: z.string().trim().url('URL invalide.').or(z.literal('')).optional(),
  username: z.string().trim().max(200).optional(),
  password: z.string().max(200).optional(),
  notes: z.string().trim().max(2000).optional(),
})

export type CommentSubmitInput = z.infer<typeof commentSubmitSchema>
export type TestimonialSubmitInput = z.infer<typeof testimonialSubmitSchema>
export type ContactSubmitInput = z.infer<typeof contactSubmitSchema>
export type ModerationActionInput = z.infer<typeof moderationActionSchema>
export type PrivateLinkCreateInput = z.infer<typeof privateLinkCreateSchema>
