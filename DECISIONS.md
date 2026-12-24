# Décisions techniques et éditoriales

Une ligne par décision prise en l'absence d'indication explicite.

- Base de données locale nommée `portfolio_pro` ; les migrations s'exécutent dans cette base existante sans la supprimer ni la recréer.
- Tailwind CSS v4 intégré via `@tailwindcss/vite` plutôt qu'un module Nuxt supplémentaire, pour un thème noir mat et or entièrement maîtrisé.
- Polices auto-hébergées via `@fontsource/inter` uniquement (titres et corps de texte) pour une lecture plus simple et un chargement plus léger, sans requête externe vers Google Fonts.
- Hachage des mots de passe avec `@node-rs/argon2` (Argon2id) qui fournit des binaires natifs Windows/Linux sans compilation C++.
- Double authentification par code à 6 chiffres envoyé par e-mail via `nodemailer` (SMTP configurable par `NUXT_SMTP_*`), expirant au bout de 10 minutes avec condensat SHA-256 en base (`sessions.two_factor_code_hash`). En développement sans SMTP configuré, le code est journalisé côté serveur uniquement.
- Conversion et redimensionnement des images téléversées réalisés avec `sharp` en format WebP, noms régénérés via `crypto.randomUUID()`.
- Modules SEO choisis : `@nuxtjs/sitemap` et `@nuxtjs/robots` avec JSON-LD et métadonnées Open Graph générés explicitement en serveur/composables pour éviter toute magie cachée et garder un contrôle total sur le rendu.
- Scripts de base de données (`migrate`, `seed`, `create-admin`, `backup`) écrits en TypeScript et exécutés directement par Node 24 (`--experimental-strip-types`), sans dépendance `tsx` supplémentaire.
- Utilisation de `zod` v4 comme source unique de validation partagée entre les formulaires clients et les routes API Nitro.
- Chiffrement applicatif des données des liens privés et des secrets TOTP avec AES-256-GCM (clé hexadécimale 64 caractères dans `NUXT_ENCRYPTION_KEY`).
- Adresses IP jamais stockées en clair : hachage HMAC-SHA256 avec sel quotidien dérivé de `NUXT_IP_SALT_SECRET` et de la date UTC.
- Sessions stockées en base (`sessions`) avec jeton aléatoire haché (SHA-256) côté serveur, cookie `httpOnly`, `sameSite=strict`, `secure` configurable via `NUXT_COOKIE_SECURE` (désactivé uniquement en HTTP local).
- Les outils graphiques précis de Vianney ne sont pas inventés : le seed crée des compétences de graphisme génériques (Logos, Affiches, Identités visuelles, Maquettes) à compléter depuis l'administration.
- Aucun témoignage fictif n'est inséré par le seed : la section d'accueil reste sobre et invite à consulter les projets ou laisser un avis tant qu'aucun témoignage n'est publié.
- Les coordonnées de contact (e-mail, téléphone, WhatsApp, liens GitHub/LinkedIn) utilisent des champs éditables dans `site_settings` avec des valeurs neutres à renseigner par Vianney dans l'administration.
- Les photos de Vianney ne sont pas générées ni issues de banques d'images : des cadres neutres gris mat avec filet doré servent d'emplacements en attente des fichiers dans `app/assets/images/photos/` ou téléversés depuis `/admin/photos`.
- L'image de partage `og:image` par défaut pointe vers `/og-default.svg` (ou la photo principale si définie dans `site_photos`) et peut être remplacée depuis l'administration.
- La langue française est la langue par défaut (`/`) ; l'anglais est prêt via `@nuxtjs/i18n` sous `/en` avec balises `hreflang` automatiques et traduction des libellés d'interface et des pages principales.
- ESLint (`@nuxt/eslint`), Prettier et `vue-tsc` sont configurés avec des règles strictes ; les scripts `lint`, `typecheck`, `test`, `build` sont vérifiés en CI GitHub Actions.
- Les fichiers de la structure `storage/uploads/` sont servis par une route serveur dédiée (`/api/media/[filename]`) avec validation stricte du nom de fichier et en-têtes `Cache-Control` adaptés.
- Les images WebP téléversées sont stockées directement en base MySQL (`media_blobs`, `MEDIUMBLOB`) afin d’être accessibles depuis tous les appareils, conteneurs et déploiements sans dépendre du disque local (repli sur `storage/uploads/` conservé pour les anciens fichiers).
- Toute l’interface publique et d’administration repose sur `@nuxt/ui` (thématisé noir mat `#0E0E0F` et or `#C9A24B` via `app/app.config.ts` et les variables `--ui-*` dans `app/assets/css/main.css`), avec `ui.fonts: false` pour conserver nos polices auto-hébergées `@fontsource`.
- Les appels HTTP côté client et admin passent par une instance `axios` unique exposée par `app/plugins/axios.ts` (`$api`) et le composable `app/composables/useApi.ts`, avec transmission automatique du cookie SSR et de l’en-tête `x-csrf-token` sur les mutations.
- Les animations d’apparition et de transition reposent sur `motion-v` (Motion.dev), centralisées dans `app/components/ui/AppMotion.vue` avec `<MotionConfig reduced-motion="user">` dans `app/app.vue`.
- Les graphiques du tableau de bord admin utilisent `chart.js` et `vue-chartjs` (rendus côté client via `<ClientOnly>` avec squelette `UiAppSkeleton` en fallback).
- Cache Redis optionnel via `ioredis` (`NUXT_REDIS_ENABLED=true` dans Docker) avec repli gracieux en local si Redis est arrêté, et invalidation automatique lors des écritures administrateur.
- Conteneurisation multi-stage via `Dockerfile` et orchestration `docker-compose.yml` (Nuxt Nitro, MySQL 8.4 `portfolio_pro` et Redis 7 Alpine).
- Arrière-plan animé discret en Three.js + GSAP (`ScrollTrigger`) isolé dans `app/components/site/AmbientBackground.vue` (`<ClientOnly>`, désactivé si `prefers-reduced-motion` est actif, ressources WebGL libérées à la destruction).
