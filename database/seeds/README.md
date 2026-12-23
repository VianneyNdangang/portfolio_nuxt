# Seeds

Les données initiales (compétences, parcours, formation, 4 projets de départ et paramètres par défaut) sont insérées de manière idempotente par :

```bash
npm run db:seed
```

Le script `scripts/seed.ts` exécute ces insertions dans la base MySQL `portfolio_pro` sans supprimer les données existantes.
