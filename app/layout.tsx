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
    default: 'LiinkeaHair | Coiffeuse à Montréal — Tresses, Locs & Cheveux Naturels',
    template: '%s | LiinkeaHair Montréal',
  },
  description:
    'LiinkeaHair, coiffeuse à Montréal spécialisée en tresses, locs, twists, extensions et soins pour cheveux naturels. Prends ton rendez-vous en ligne dès aujourd\'hui. Hair stylist in Montreal.',
  applicationName: 'LiinkeaHair',
  authors: [{ name: 'LiinkeaHair' }],
  creator: 'LiinkeaHair',
  publisher: 'LiinkeaHair',
  category: 'Salon de coiffure',
  keywords: [
    'LiinkeaHair',
    'Liinkea Hair',
    'Liinkea',
    'coiffeuse Montréal',
    'coiffeuse afro Montréal',
    'salon de coiffure Montréal',
    'tresses Montréal',
    'tresses africaines Montréal',
    'box braids Montréal',
    'knotless braids Montréal',
    'locs Montréal',
    'dreadlocks Montréal',
    'retwist locs Montréal',
    'twists Montréal',
    'coiffure cheveux naturels Montréal',
    'soin cheveux naturels Montréal',
    'extensions cheveux Montréal',
    'coiffeuse cheveux afro Montréal',
    'hair stylist Montreal',
    'braids Montreal',
    'natural hair Montreal',
  ],
  alternates: {
    canonical: 'https://www.liinkeahair.com',
    languages: {
      'fr-CA': 'https://www.liinkeahair.com',
      'en-CA': 'https://www.liinkeahair.com',
      'x-default': 'https://www.liinkeahair.com',
    },
  },
  icons: {
    icon: '/og-image.jpg',
    apple: '/og-image.jpg',
  },
  openGraph: {
    title: 'LiinkeaHair | Coiffeuse à Montréal — Tresses, Locs & Cheveux Naturels',
    description:
      'Coiffeuse à Montréal spécialisée en tresses, locs, twists, extensions et soins pour cheveux naturels. Réserve ton rendez-vous en ligne.',
    url: 'https://www.liinkeahair.com',
    siteName: 'LiinkeaHair',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'LiinkeaHair — coiffeuse à Montréal' }],
    type: 'website',
    locale: 'fr_CA',
    alternateLocale: ['en_CA'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LiinkeaHair | Coiffeuse à Montréal',
    description:
      'Coiffeuse à Montréal spécialisée en tresses, locs, twists, extensions et soins pour cheveux naturels.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  '@id': 'https://www.liinkeahair.com/#business',
  name: 'LiinkeaHair',
  alternateName: ['Liinkea Hair', 'Liinkea'],
  url: 'https://www.liinkeahair.com',
  image: 'https://www.liinkeahair.com/og-image.jpg',
  logo: 'https://www.liinkeahair.com/og-image.jpg',
  description:
    'Salon de coiffure à Montréal spécialisé en dreads/locs, retwist, départ de dreads, tresses, extensions et soins pour cheveux naturels.',
  telephone: '+1-514-909-1658',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '5142 Rue Jarry E',
    addressLocality: 'Montréal',
    addressRegion: 'QC',
    postalCode: 'H1R 1Y4',
    addressCountry: 'CA',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 45.5872,
    longitude: -73.5952,
  },
  areaServed: {
    '@type': 'City',
    name: 'Montréal',
  },
  priceRange: '$$',
  currenciesAccepted: 'CAD',
  knowsLanguage: ['fr-CA', 'en-CA'],
  sameAs: [
    'https://www.instagram.com/liinkeahair',
    'https://www.facebook.com/liinkeahair',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services de coiffure',
    itemListElement: [
      'Tresses',
      'Knotless Braids',
      'Box Braids',
      'Locs & Retwist',
      'Twists',
      'Extensions de cheveux',
      'Soins cheveux naturels',
      'Lavage & Traitement',
    ].map((service) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: service },
    })),
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr-CA" className={`${cormorant.variable} ${montserrat.variable}`}>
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
