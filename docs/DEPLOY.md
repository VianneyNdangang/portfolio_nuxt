# Déploiement

## Prérequis serveur

- Node.js 24 LTS
- MySQL 8+ (base `portfolio_pro` créée en `utf8mb4_unicode_ci`)
- Reverse proxy (Nginx ou Caddy) avec certificat HTTPS

## Étapes

1. Cloner le dépôt et installer les dépendances :
   ```bash
   npm ci
   ```
2. Copier `.env.example` vers `.env` et renseigner les variables :
   - `NUXT_APP_ENV=production`
   - `NUXT_PUBLIC_SITE_URL=https://vianneyndangang.pro`
   - `NUXT_COOKIE_SECURE=true`
   - `NUXT_DB_HOST`, `NUXT_DB_PORT`, `NUXT_DB_USER`, `NUXT_DB_PASSWORD`, `NUXT_DB_NAME=portfolio_pro`
   - `NUXT_SESSION_SECRET`, `NUXT_ENCRYPTION_KEY`, `NUXT_IP_SALT_SECRET`
3. Appliquer les migrations et le seed :
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Créer le compte administrateur :
   ```bash
   npm run db:create-admin
   ```
5. Compiler et lancer le serveur Nitro :
   ```bash
   npm run build
   node .output/server/index.mjs
   ```
   Utiliser `systemd` ou `pm2` pour maintenir le processus actif et redémarrer automatiquement.

## Reverse proxy (Nginx)

Rediriger le trafic HTTPS vers `http://127.0.0.1:3000` en transmettant `Host`, `X-Real-IP`, `X-Forwarded-For` et `X-Forwarded-Proto`.

## Supervision et sauvegardes

- Vérifier `/api/health` (retourne `200` si MySQL répond, `503` sinon).
- Planifier une tâche cron quotidienne exécutant `npm run db:backup` et copier le dossier `backups/` hors du serveur.
