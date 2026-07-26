import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Keep private, auth, and app-internal routes out of the index so Google
      // never surfaces the login page instead of the public homepage.
      disallow: [
        '/admin',
        '/api/',
        '/auth/',
        '/dashboard',
        '/staff',
        '/portal',
        '/coming-soon',
      ],
    },
    sitemap: 'https://www.liinkeahair.com/sitemap.xml',
    host: 'https://www.liinkeahair.com',
  }
}
