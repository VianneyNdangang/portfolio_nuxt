import { z } from 'zod'

const envSchema = z.object({
  NUXT_APP_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NUXT_DB_HOST: z.string().min(1, 'NUXT_DB_HOST est requis.'),
  NUXT_DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  NUXT_DB_USER: z.string().min(1, 'NUXT_DB_USER est requis.'),
  NUXT_DB_PASSWORD: z.string().default(''),
  NUXT_DB_NAME: z.string().min(1, 'NUXT_DB_NAME est requis.'),
  NUXT_DB_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(50).default(10),
  NUXT_SESSION_SECRET: z
    .string()
    .min(32, 'NUXT_SESSION_SECRET doit contenir au moins 32 caractères.'),
  NUXT_ENCRYPTION_KEY: z
    .string()
    .regex(/^[a-fA-F0-9]{64}$/, 'NUXT_ENCRYPTION_KEY doit être une clé hexadécimale de 64 caractères.'),
  NUXT_IP_SALT_SECRET: z
    .string()
    .min(32, 'NUXT_IP_SALT_SECRET doit contenir au moins 32 caractères.'),
  NUXT_UPLOAD_DIR: z.string().min(1).default('storage/uploads'),
  NUXT_BACKUP_DIR: z.string().min(1).default('backups'),
  NUXT_COOKIE_SECURE: z.string().optional().default('false'),
  NUXT_SMTP_HOST: z.string().optional().default(''),
  NUXT_SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  NUXT_SMTP_SECURE: z.string().optional().default('false'),
  NUXT_SMTP_USER: z.string().optional().default(''),
  NUXT_SMTP_PASSWORD: z.string().optional().default(''),
  NUXT_SMTP_FROM: z.string().optional().default('noreply@portfolio.local'),
  NUXT_REDIS_ENABLED: z.string().optional().default('false'),
  NUXT_REDIS_URL: z.string().optional().default('redis://127.0.0.1:6379'),
})

export type ValidatedEnv = z.infer<typeof envSchema>

export function validateEnv(source: NodeJS.ProcessEnv = process.env): ValidatedEnv {
  const parsed = envSchema.safeParse(source)
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')
    throw new Error(`Configuration d'environnement invalide :\n${details}`)
  }
  return parsed.data
}
