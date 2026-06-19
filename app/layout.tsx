import type { Metadata } from 'next'
import { Cormorant_Garamond, Montserrat } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Providers } from '@/components/providers'
import './globals.css'

const cormorant = Cormorant_Garamond({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif"
});

const montserrat = Montserrat({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.liinkeahair.com'),
  title: {
    default: 'Liinkea Hair | Premium Hair Studio Montreal',
    template: '%s | Liinkea Hair',
  },
  description: 'Luxury braids, locs, twists and hair treatments in Montreal. Book your premium hair experience today.',
  keywords: [
    'Liinkea Hair',
    'hair studio Montreal',
    'braids Montreal',
    'locs Montreal',
    'dreads Montreal',
    'natural hair Montreal',
    'hair extensions Montreal',
    'salon tresses Montréal',
  ],
  alternates: {
    canonical: 'https://www.liinkeahair.com',
  },
  icons: {
    icon: '/og-image.jpg',
    apple: '/og-image.jpg',
  },
  openGraph: {
    title: 'Liinkea Hair | Premium Hair Studio Montreal',
    description: 'Luxury braids, locs, twists and hair treatments in Montreal.',
    url: 'https://www.liinkeahair.com',
    siteName: 'Liinkea Hair',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Liinkea Hair Studio Montreal' }],
    type: 'website',
    locale: 'en_CA',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Liinkea Hair | Premium Hair Studio Montreal',
    description: 'Luxury braids, locs, twists and hair treatments in Montreal.',
    images: ['/og-image.jpg'],
  },
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  name: 'Liinkea Hair',
  url: 'https://www.liinkeahair.com',
  image: 'https://www.liinkeahair.com/og-image.jpg',
  description: 'Luxury braids, locs, twists and hair treatments in Montreal.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Montreal',
    addressRegion: 'QC',
    addressCountry: 'CA',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 45.5017,
    longitude: -73.5673,
  },
  priceRange: '$$',
  sameAs: [
    'https://www.instagram.com/liinkeahair',
    'https://www.facebook.com/liinkeahair',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <Providers>
          {children}
        </Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
