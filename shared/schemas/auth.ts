import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide.'),
  password: z.string().min(1, 'Saisis ton mot de passe.'),
})

export const totpVerifySchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, 'Le code doit contenir au moins 6 caractères.')
    .max(16, 'Code invalide.'),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis.'),
  newPassword: z
    .string()
    .min(12, 'Le nouveau mot de passe doit faire au moins 12 caractères.')
    .max(128, 'Mot de passe trop long.'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type TotpVerifyInput = z.infer<typeof totpVerifySchema>
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>
