import { z } from 'zod'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Le slug est trop court.')
    .max(160, 'Le slug est trop long.')
    .regex(slugPattern, 'Utilise uniquement des lettres minuscules, chiffres et tirets.'),
  title: z.string().trim().min(2, 'Le titre est requis.').max(180),
  subtitle: z.string().trim().min(2, 'Le sous-titre est requis.').max(240),
  category: z.enum(['dev', 'graphisme']),
  contextText: z.string().trim().min(10, 'Décris le contexte en quelques mots.').max(5000),
  roleText: z.string().trim().min(4, 'Indique ton rôle sur le projet.').max(2000),
  description: z.string().trim().min(10, 'La description est trop courte.').max(10000),
  resultText: z.string().trim().min(4, 'Précise le résultat ou l’état du projet.').max(3000),
  stack: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  demoUrl: z
    .string()
    .trim()
    .url('URL de démonstration invalide.')
    .or(z.literal(''))
    .nullable()
    .optional(),
  repoUrl: z
    .string()
    .trim()
    .url('URL du dépôt invalide.')
    .or(z.literal(''))
    .nullable()
    .optional(),
  status: z.enum(['draft', 'published']).default('draft'),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  yearLabel: z.string().trim().max(20).nullable().optional(),
})

export const projectImageMetaSchema = z.object({
  altText: z.string().trim().min(2, 'Le texte alternatif est requis.').max(240),
  caption: z.string().trim().max(240).nullable().optional(),
  isCover: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
})

export const sitePhotoMetaSchema = z.object({
  altText: z.string().trim().min(2, 'Le texte alternatif est requis.').max(240),
  slot: z.enum(['hero', 'about', 'gallery']),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
})

export type ProjectInput = z.infer<typeof projectSchema>
export type ProjectImageMetaInput = z.infer<typeof projectImageMetaSchema>
export type SitePhotoMetaInput = z.infer<typeof sitePhotoMetaSchema>
