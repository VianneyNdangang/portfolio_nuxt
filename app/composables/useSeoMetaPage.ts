interface SeoPageOptions {
  title: string
  description: string
  path: string
  image?: string
  type?: 'website' | 'article'
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

export function useSeoMetaPage(options: SeoPageOptions) {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const siteUrl = (config.public.siteUrl || 'https://vianneyndangang.pro').replace(/\/$/, '')
  const canonicalUrl = `${siteUrl}${options.path}`
  const ogImage = options.image
    ? options.image.startsWith('http')
      ? options.image
      : `${siteUrl}${options.image}`
    : `${siteUrl}/og-default.svg`

  const altFr = options.path.startsWith('/en')
    ? options.path.replace(/^\/en/, '') || '/'
    : options.path
  const altEn = options.path.startsWith('/en')
    ? options.path
    : options.path === '/'
      ? '/en'
      : `/en${options.path}`

  useSeoMeta({
    title: options.title,
    description: options.description,
    ogTitle: `${options.title} — Vianney Ndangang`,
    ogDescription: options.description,
    ogUrl: canonicalUrl,
    ogType: options.type || 'website',
    ogLocale: locale.value === 'en' ? 'en_US' : 'fr_CM',
    ogImage,
    twitterCard: 'summary_large_image',
    twitterTitle: `${options.title} — Vianney Ndangang`,
    twitterDescription: options.description,
    twitterImage: ogImage,
  })

  const scripts = options.jsonLd
    ? [
        {
          type: 'application/ld+json' as const,
          innerHTML: JSON.stringify(options.jsonLd),
        },
      ]
    : []

  useHead({
    link: [
      { rel: 'canonical', href: canonicalUrl },
      { rel: 'alternate', hreflang: 'fr', href: `${siteUrl}${altFr}` },
      { rel: 'alternate', hreflang: 'en', href: `${siteUrl}${altEn}` },
      { rel: 'alternate', hreflang: 'x-default', href: `${siteUrl}${altFr}` },
    ],
    script: scripts,
  })
}
