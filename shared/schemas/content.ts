import { z } from 'zod'

export const skillSchema = z.object({
  category: z.enum(['dev', 'conception', 'graphisme']),
  name: z.string().trim().min(1, 'Le nom est requis.').max(120),
  level: z.string().trim().max(60).nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
})

export const experienceSchema = z.object({
  kind: z.enum(['work', 'education']),
  organization: z.string().trim().min(2, 'L’organisation est requise.').max(160),
  roleTitle: z.string().trim().min(2, 'L’intitulé est requis.').max(160),
  periodLabel: z.string().trim().min(2, 'La période est requise.').max(80),
  location: z.string().trim().max(120).nullable().optional(),
  summary: z.string().trim().min(5, 'Le résumé est trop court.').max(3000),
  sortOrder: z.number().int().min(0).max(9999).default(0),
})

export const settingsSchema = z.record(z.string().trim().min(1).max(120), z.string().max(2000))

export type SkillInput = z.infer<typeof skillSchema>
export type ExperienceInput = z.infer<typeof experienceSchema>
