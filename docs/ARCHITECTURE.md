# Architecture

## Flux de données

```text
Requête HTTP
  → server/middleware/ (en-têtes sécurité, session, suivi des visites)
  → server/api/        (route fine : lecture requête, appel service, réponse)
  → server/services/   (validation zod, règles métier, journal d'audit)
  → server/repositories/ (SQL préparé via mysql2 uniquement)
  → MySQL (base portfolio_pro)
```

## Rôle des dossiers

- `app/` : interface Nuxt 4 (pages publiques, espace `/admin`, layouts, composants, composables, CSS).
- `server/api/` : points d'entrée REST Nitro. Aucune logique métier ni requête SQL.
- `server/services/` : règles métier par domaine (`authService`, `projectService`, `contentService`, `interactionService`, `privateLinkService`, `analyticsService`).
- `server/repositories/` : seul endroit autorisé à exécuter du SQL.
- `server/utils/` : utilitaires techniques (db, crypto, totp, logger, errors, upload, rateLimit, env, auth, request).
- `shared/` : types TypeScript et schémas zod partagés entre le front et le back.
- `database/migrations/` : migrations SQL versionnées (`001_init.sql`, etc.). Une migration appliquée n'est jamais modifiée.
- `database/seeds/` : données initiales du portfolio.
- `scripts/` : commandes locales (`migrate.ts`, `seed.ts`, `create-admin.ts`, `backup.ts`).
- `storage/uploads/` : images téléversées et converties en WebP (servies via `/api/media/[filename]`).

## Ajouter une table et une page

1. Créer un nouveau fichier `database/migrations/002_nom.sql` et exécuter `npm run db:migrate`.
2. Ajouter le type dans `shared/types/index.ts` et le schéma zod dans `shared/schemas/`.
3. Créer `server/repositories/nomRepository.ts` avec des requêtes préparées.
4. Créer `server/services/nomService.ts` avec la validation et la journalisation `audit_log` si nécessaire.
5. Exposer les routes fines dans `server/api/` (et protéger celles d'administration avec `requireAdmin(event, true)`).
6. Créer la page correspondante dans `app/pages/`.
