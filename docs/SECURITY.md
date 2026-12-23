# Sécurité

## Mesures en place

- Mots de passe hachés avec Argon2id (`@node-rs/argon2`).
- Sessions stockées en base (`sessions`) avec jeton aléatoire haché SHA-256 ; cookie `httpOnly`, `sameSite=strict`, `secure` en production.
- Double authentification TOTP obligatoire pour accéder à `/admin` et aux routes `/api/admin/*`, avec codes de secours à usage unique.
- Protection CSRF sur toutes les mutations d'administration via l'en-tête `x-csrf-token`.
- Blocage temporaire après 5 tentatives de connexion échouées et limitation de débit sur la connexion, la 2FA, le contact, les commentaires et les témoignages.
- Chiffrement AES-256-GCM des secrets TOTP et des identifiants des liens privés `/acces/[jeton]`.
- Requêtes SQL strictement préparées (`mysql2`).
- Téléversement d'images filtré par type MIME et taille (8 Mo max), réencodé en WebP avec `sharp` sous un nom UUID.
- En-têtes HTTP de sécurité : CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy et HSTS en production.
- Journalisation structurée sans mot de passe, jeton ni adresse IP brute.

## Rotation des secrets

1. Générer de nouvelles valeurs aléatoires (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
2. Mettre à jour `NUXT_SESSION_SECRET` et `NUXT_IP_SALT_SECRET` dans `.env` puis redémarrer le serveur (les sessions en cours restent valides mais les nouveaux hachages d'IP changent).
3. Pour `NUXT_ENCRYPTION_KEY`, rechiffrer au préalable `users.totp_secret_enc` et `private_links.payload_enc` ou réinitialiser la 2FA et révoquer les anciens liens privés.

## Que faire en cas de compromission

1. Révoquer toutes les sessions en base : `DELETE FROM sessions;`.
2. Changer le mot de passe administrateur avec `npm run db:create-admin`.
3. Révoquer tous les liens privés actifs (`UPDATE private_links SET revoked = 1;`).
4. Inspecter `audit_log` pour repérer les actions récentes suspectes.
5. Effectuer la rotation des secrets dans `.env` et redémarrer l'application.
