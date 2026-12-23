# Portfolio — Vianney Ndangang

Portfolio fullstack de Vianney Ndangang (développeur web fullstack et graphiste à Douala). Construit avec Nuxt 4 (SSR), TypeScript, Tailwind CSS v4, Nitro et MySQL (`portfolio_pro`).

## Installation locale

1. Installer les dépendances :
   ```bash
   npm install
   ```
2. Copier `.env.example` vers `.env` et vérifier les accès MySQL (`NUXT_DB_NAME=portfolio_pro`) ainsi que les trois secrets (`NUXT_SESSION_SECRET`, `NUXT_ENCRYPTION_KEY`, `NUXT_IP_SALT_SECRET`).
   La base `portfolio_pro` doit déjà exister ; les migrations ne la suppriment ni ne la recréent.
3. Appliquer les migrations et les données initiales :
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Créer le compte administrateur :
   ```bash
   npm run db:create-admin
   ```
5. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```

## Scripts disponibles

- `npm run dev` : démarre Nuxt en développement.
- `npm run build` : compile le build de production SSR.
- `npm run lint` : vérifie le code avec ESLint.
- `npm run typecheck` : vérifie les types avec `vue-tsc`.
- `npm test` : exécute les tests unitaires Vitest.
- `npm run test:e2e` : exécute les tests Playwright.
- `npm run db:migrate` : applique les migrations SQL dans `portfolio_pro`.
- `npm run db:seed` : insère les compétences, le parcours et les 4 projets de départ.
- `npm run db:create-admin` : crée ou met à jour le compte administrateur unique.
- `npm run db:backup` : sauvegarde la base `portfolio_pro` et les médias téléversés.

## Documentation

- [ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [SECURITY.md](docs/SECURITY.md)
- [DEPLOY.md](docs/DEPLOY.md)
- [MAINTENANCE.md](docs/MAINTENANCE.md)
- [DECISIONS.md](DECISIONS.md)
