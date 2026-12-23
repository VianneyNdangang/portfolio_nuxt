import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  future: {
    compatibilityVersion: 4,
  },
  css: [
    '@fontsource/inter/400.css',
    '@fontsource/inter/500.css',
    '@fontsource/inter/600.css',
    '~/assets/css/main.css',
  ],
  modules: ['@nuxt/ui', '@nuxt/image', '@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap', '@nuxt/eslint'],
  ui: {
    fonts: false,
  },
  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  i18n: {
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://vianneyndangang.pro',
    defaultLocale: 'fr',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    locales: [
      { code: 'fr', language: 'fr-CM', file: 'fr.json', name: 'Français' },
      { code: 'en', language: 'en-US', file: 'en.json', name: 'English' },
    ],
    detectBrowserLanguage: false,
  },
  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'https://vianneyndangang.pro',
    name: process.env.NUXT_PUBLIC_SITE_NAME || 'Vianney Ndangang',
  },
  robots: {
    disallow: ['/admin', '/admin/', '/acces/', '/api/admin/', '/api/access/'],
    sitemap: '/sitemap.xml',
  },
  sitemap: {
    exclude: ['/admin/**', '/acces/**', '/en/admin/**', '/en/acces/**'],
    sources: ['/api/__sitemap__/urls'],
  },
  image: {
    format: ['avif', 'webp'],
    quality: 82,
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
  },
  runtimeConfig: {
    appEnv: process.env.NUXT_APP_ENV || 'development',
    dbHost: process.env.NUXT_DB_HOST || '127.0.0.1',
    dbPort: Number(process.env.NUXT_DB_PORT || 3306),
    dbUser: process.env.NUXT_DB_USER || 'root',
    dbPassword: process.env.NUXT_DB_PASSWORD || '',
    dbName: process.env.NUXT_DB_NAME || 'portfolio_pro',
    dbConnectionLimit: Number(process.env.NUXT_DB_CONNECTION_LIMIT || 10),
    sessionSecret: process.env.NUXT_SESSION_SECRET || '',
    encryptionKey: process.env.NUXT_ENCRYPTION_KEY || '',
    ipSaltSecret: process.env.NUXT_IP_SALT_SECRET || '',
    uploadDir: process.env.NUXT_UPLOAD_DIR || 'storage/uploads',
    backupDir: process.env.NUXT_BACKUP_DIR || 'backups',
    cookieSecure: process.env.NUXT_COOKIE_SECURE === 'true',
    smtpHost: process.env.NUXT_SMTP_HOST || '',
    smtpPort: Number(process.env.NUXT_SMTP_PORT || 587),
    smtpSecure: process.env.NUXT_SMTP_SECURE === 'true',
    smtpUser: process.env.NUXT_SMTP_USER || '',
    smtpPassword: process.env.NUXT_SMTP_PASSWORD || '',
    smtpFrom: process.env.NUXT_SMTP_FROM || 'noreply@portfolio.local',
    redisEnabled: process.env.NUXT_REDIS_ENABLED === 'true',
    redisUrl: process.env.NUXT_REDIS_URL || 'redis://127.0.0.1:6379',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://vianneyndangang.pro',
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || 'Vianney Ndangang',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      titleTemplate: '%s — Vianney Ndangang',
      meta: [
        { name: 'theme-color', content: '#0E0E0F' },
        { name: 'author', content: 'Vianney Ndangang' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },
  nitro: {
    routeRules: {
      '/api/admin/**': { headers: { 'Cache-Control': 'no-store' } },
      '/acces/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
      '/admin/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    },
  },
})
