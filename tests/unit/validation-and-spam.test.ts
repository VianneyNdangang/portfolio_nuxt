import { describe, expect, it } from 'vitest'
import { commentSubmitSchema, contactSubmitSchema, testimonialSubmitSchema } from '../../shared/schemas/interactions'
import { projectSchema } from '../../shared/schemas/projects'
import { validateEnv } from '../../server/utils/env'
import { checkRateLimit, clearRateLimit } from '../../server/utils/rateLimit'
import { validateAntiSpam } from '../../server/utils/request'

describe('shared zod validation', () => {
  it('rejects invalid slugs and accepts valid projects', () => {
    const bad = projectSchema.safeParse({
      slug: 'Slug Avec Espaces',
      title: 'Test',
      subtitle: 'Sous-titre',
      category: 'dev',
      contextText: 'Contexte suffisamment long.',
      roleText: 'Développeur',
      description: 'Description détaillée du projet.',
      resultText: 'Livré',
    })
    expect(bad.success).toBe(false)

    const good = projectSchema.safeParse({
      slug: 'outil-de-suivi',
      title: 'Outil de suivi',
      subtitle: 'Suivi interne simple',
      category: 'dev',
      contextText: 'Contexte suffisamment long.',
      roleText: 'Développeur fullstack',
      description: 'Description détaillée du projet.',
      resultText: 'Mis en production.',
      stack: ['Nuxt', 'MySQL'],
    })
    expect(good.success).toBe(true)
  })

  it('validates comments, testimonials and contact payloads', () => {
    expect(
      commentSubmitSchema.safeParse({
        authorName: 'Paul',
        authorEmail: 'paul@exemple.cm',
        body: 'Très clair sur la partie FIFO.',
        startedAt: Date.now() - 5000,
      }).success,
    ).toBe(true)

    expect(
      testimonialSubmitSchema.safeParse({
        authorName: 'Claire',
        rating: 6,
        body: 'Note hors limite qui doit être refusée.',
        startedAt: Date.now() - 5000,
      }).success,
    ).toBe(false)

    expect(
      contactSubmitSchema.safeParse({
        senderName: 'Jean',
        senderEmail: 'jean@exemple.cm',
        subject: 'Site web',
        body: 'Bonjour, j’ai besoin d’un site pour mon activité.',
        startedAt: Date.now() - 5000,
      }).success,
    ).toBe(true)
  })
})

describe('anti-spam and rate limiting', () => {
  it('blocks honeypot and overly fast submissions', () => {
    expect(validateAntiSpam('http://spam.test', Date.now() - 10_000)).toBe(false)
    expect(validateAntiSpam('', Date.now() - 200)).toBe(false)
    expect(validateAntiSpam('', Date.now() - 5000)).toBe(true)
  })

  it('enforces sliding rate limit windows', () => {
    const key = 'unit-test-key'
    clearRateLimit(key)
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true)
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true)
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false)
    clearRateLimit(key)
  })
})

describe('env validation', () => {
  it('fails with a clear French message when secrets are missing', () => {
    expect(() => validateEnv({} as NodeJS.ProcessEnv)).toThrow(/Configuration d'environnement invalide/)
  })
})
