import 'dotenv/config'
import mysql from 'mysql2/promise'

const SKILLS = [
  ['dev', 'TypeScript', null, 1],
  ['dev', 'Nuxt', null, 2],
  ['dev', 'Vue', null, 3],
  ['dev', 'React', null, 4],
  ['dev', 'Tailwind CSS', null, 5],
  ['dev', 'Python', null, 6],
  ['dev', 'Django', null, 7],
  ['dev', 'Django REST Framework', null, 8],
  ['dev', 'MySQL', null, 9],
  ['dev', 'Intégration d’API REST', null, 10],
  ['conception', 'Spécifications fonctionnelles', null, 1],
  ['conception', 'Documentation d’API', null, 2],
  ['conception', 'Modèles de données', null, 3],
  ['graphisme', 'Logos', null, 1],
  ['graphisme', 'Affiches', null, 2],
  ['graphisme', 'Identités visuelles', null, 3],
  ['graphisme', 'Maquettes', null, 4],
] as const

const EXPERIENCES = [
  {
    kind: 'work',
    organization: 'LMT GROUP Axess',
    roleTitle: 'Développeur web',
    periodLabel: 'Expérience professionnelle',
    location: 'Douala, Cameroun',
    summary:
      'Développement d’applications de gestion, intégration d’API REST, création d’interfaces responsives et mise en place de tableaux de bord.',
    sortOrder: 1,
  },
  {
    kind: 'work',
    organization: 'Glotelho ECOMMERCE',
    roleTitle: 'Développeur web',
    periodLabel: 'Expérience professionnelle',
    location: 'Douala, Cameroun',
    summary:
      'Travail sur des applications de gestion, intégration d’API REST, amélioration d’interfaces responsives et écrans de suivi.',
    sortOrder: 2,
  },
  {
    kind: 'education',
    organization: 'Institut Universitaire du Golfe de Guinée',
    roleTitle: 'Bac +2 en Génie Logiciel',
    periodLabel: 'Formation',
    location: 'Douala, Cameroun',
    summary: 'Bases en algorithmique, modélisation de données, développement web et génie logiciel.',
    sortOrder: 1,
  },
] as const

const PROJECTS = [
  {
    slug: 'controle-des-depenses',
    title: 'Contrôle des dépenses',
    subtitle: 'Suivi des dépenses et des engagements financiers.',
    category: 'dev',
    contextText:
      'Une structure avait besoin de suivre ses dépenses courantes et ses engagements financiers depuis un seul outil, sans multiplier les fichiers tableur.',
    roleText:
      'Conception du modèle de données, développement fullstack, mise en place de l’API et déploiement en freelance.',
    description:
      'Application web permettant d’enregistrer les dépenses, de rattacher chaque engagement à une ligne budgétaire et de consulter l’état réel des sorties de trésorerie. L’interface privilégie la saisie rapide et la lisibilité sur écran desktop comme sur mobile.',
    resultText:
      'Application développée et déployée en production, utilisée pour suivre les engagements au quotidien.',
    stack: ['Nuxt.js', 'TypeScript', 'MySQL'],
    status: 'published',
    featured: 1,
    sortOrder: 1,
    yearLabel: '2025',
  },
  {
    slug: 'gestion-de-stock-fifo',
    title: 'Gestion de stock',
    subtitle: 'Logique FIFO, droits par rôle et réapprovisionnement automatisé.',
    category: 'dev',
    contextText:
      'Besoin de fiabiliser les sorties de stock selon l’ordre d’entrée (FIFO), de contrôler les actions sensibles et d’anticiper les ruptures.',
    roleText:
      'Architecture front-end, implémentation de la logique métier FIFO, gestion des privilèges attribués par l’administrateur et écrans de rapports.',
    description:
      'Outil de gestion d’inventaire avec entrées/sorties en premier entré premier sorti, attribution fine des droits par profil, alertes et réapprovisionnement automatisé, ainsi que génération de rapports exploitables. Commencé avec Vue 3, Pinia et Tailwind CSS, avec une évolution prévue vers Nuxt.',
    resultText:
      'Base fonctionnelle claire avec séparation nette des rôles et suivi des lots.',
    stack: ['Vue 3', 'Pinia', 'Tailwind CSS', 'Nuxt'],
    status: 'published',
    featured: 1,
    sortOrder: 2,
    yearLabel: '2025',
  },
  {
    slug: 'conciergerie-diaspora-camerounaise',
    title: 'Conciergerie web pour la diaspora',
    subtitle: 'Spécification, modèle de données, API et système de composants.',
    category: 'dev',
    contextText:
      'Un projet de service destiné à la diaspora camerounaise devait être cadré techniquement avant le développement complet.',
    roleText:
      'Rédaction des spécifications du site, modélisation de la base de données, définition des endpoints d’API et structuration du système de composants UI.',
    description:
      'Travail d’architecture et de conception web : parcours utilisateur, règles métier de suivi des demandes, contrats d’API documentés et bibliothèque de composants réutilisables pensée pour Nuxt, TypeScript et Tailwind CSS.',
    resultText:
      'Socle technique documenté et prêt pour l’implémentation des écrans et du back-end.',
    stack: ['Nuxt', 'TypeScript', 'Tailwind CSS'],
    status: 'published',
    featured: 1,
    sortOrder: 3,
    yearLabel: '2025',
  },
  {
    slug: 'plateforme-petite-enfance-sante-maternelle',
    title: 'Mise en relation familles et santé maternelle',
    subtitle: 'Cahier des charges technique et API REST pour la petite enfance.',
    category: 'dev',
    contextText:
      'Le projet vise à rapprocher les familles de professionnels de la petite enfance et de la santé maternelle via une plateforme dédiée.',
    roleText:
      'Rédaction du cahier des charges technique, conception des schémas de données et mise en place de l’API REST.',
    description:
      'Définition des comptes utilisateurs, de la recherche de professionnels, des flux de prise de contact et des règles de sécurité. Le back-end repose sur Django REST Framework, couplé à une interface React et TypeScript.',
    resultText:
      'Architecture API structurée et cahier des charges validable par les équipes produit.',
    stack: ['Django REST Framework', 'React', 'TypeScript'],
    status: 'published',
    featured: 1,
    sortOrder: 4,
    yearLabel: '2025',
  },
] as const

const SETTINGS = [
  ['siteTitle', 'Vianney Ndangang'],
  ['tagline', 'Développeur web fullstack et graphiste à Douala'],
  ['location', 'Douala, Cameroun'],
  ['contactEmail', ''],
  ['contactPhone', ''],
  ['whatsappNumber', ''],
  ['githubUrl', ''],
  ['linkedinUrl', ''],
  ['availabilityNote', 'Disponible pour des missions de développement web et d’identité visuelle.'],
  ['legalName', 'Vianney Ndangang'],
  ['legalAddress', 'Douala, Cameroun'],
  ['hostingProvider', 'À renseigner depuis l’administration'],
] as const

async function runSeed() {
  const dbName = process.env.NUXT_DB_NAME || 'portfolio_pro'
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DB_PORT || 3306),
    user: process.env.NUXT_DB_USER || 'root',
    password: process.env.NUXT_DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
  })

  try {
    for (const [category, name, level, sortOrder] of SKILLS) {
      await connection.execute(
        `INSERT IGNORE INTO skills (category, name, level, sort_order) VALUES (?, ?, ?, ?)`,
        [category, name, level, sortOrder],
      )
    }

    const [expCountRows] = await connection.query<Array<mysql.RowDataPacket & { total: number }>>(
      'SELECT COUNT(*) AS total FROM experiences',
    )
    if (Number(expCountRows[0]?.total || 0) === 0) {
      for (const exp of EXPERIENCES) {
        await connection.execute(
          `INSERT INTO experiences (kind, organization, role_title, period_label, location, summary, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [exp.kind, exp.organization, exp.roleTitle, exp.periodLabel, exp.location, exp.summary, exp.sortOrder],
        )
      }
    }

    for (const project of PROJECTS) {
      await connection.execute(
        `INSERT INTO projects (
          slug, title, subtitle, category, context_text, role_text, description,
          result_text, stack_json, status, featured, sort_order, year_label, published_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE id = id`,
        [
          project.slug,
          project.title,
          project.subtitle,
          project.category,
          project.contextText,
          project.roleText,
          project.description,
          project.resultText,
          JSON.stringify(project.stack),
          project.status,
          project.featured,
          project.sortOrder,
          project.yearLabel,
        ],
      )
    }

    for (const [key, value] of SETTINGS) {
      await connection.execute(
        `INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)`,
        [key, value],
      )
    }

    process.stdout.write(`Seed terminé sur la base "${dbName}".\n`)
  } finally {
    await connection.end()
  }
}

runSeed().catch((err) => {
  console.error('Échec du seed :', err instanceof Error ? err.message : err)
  process.exit(1)
})
