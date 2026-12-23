# Maintenance

## Ajouter ou modifier un projet

Se connecter sur `/admin/login` avec le mot de passe et le code TOTP, puis ouvrir `/admin/projets`. Remplir le formulaire, ajouter des images (converties automatiquement en WebP) et passer le statut à `Publié`.

## Ajouter les photos de Vianney

Aller dans `/admin/photos`, choisir le fichier, renseigner le texte alternatif, sélectionner l'emplacement (`hero`, `about` ou `gallery`) et cocher « Définir comme photo principale » pour le portrait de l'accueil et `og:image`.

## Changer le mot de passe administrateur

- Depuis `/admin/parametres` (section « Changer le mot de passe »), ou
- En ligne de commande :
  ```bash
  npm run db:create-admin
  ```

## Sauvegarder et restaurer

Créer une sauvegarde JSON de `portfolio_pro` + copie des fichiers `storage/uploads/` :
```bash
npm run db:backup
```
La sauvegarde est déposée dans `backups/backup-AAAA-MM-JJ.../`. Pour restaurer les médias, recopier le dossier `uploads/` dans `storage/uploads/`. Pour restaurer la base, réimporter les tables depuis le fichier `portfolio_pro.json` ou via une sauvegarde `mysqldump` dédiée en production.

## Vérifications courantes

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Mettre à jour les dépendances

1. Exécuter `npm outdated`.
2. Mettre à jour de façon ciblée avec `npm update <paquet>`.
3. Relancer `npm run lint`, `npm run typecheck`, `npm test` et `npm run build` avant de déployer.
