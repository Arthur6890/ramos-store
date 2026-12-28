import type { MetadataRoute } from 'next'

// Every photo a crawler loads can cost a Vercel Blob operation, and the catalog has ~1,500.
const AI_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bytespider',
  'Amazonbot',
  'meta-externalagent',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/carrinho',
          // Filter combinations repeat the same Jerseys. Plain pagination stays open: with
          // no sitemap, it is how search engines reach every Jersey page.
          '/*?*club=',
          '/*?*fitLine=',
          '/*?*league=',
          '/*?*q=',
        ],
      },
      { userAgent: AI_CRAWLERS, disallow: '/' },
    ],
  }
}
