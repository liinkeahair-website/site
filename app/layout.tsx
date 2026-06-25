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
    default: 'LiinkeaHair | Hair Stylist in Montreal',
    template: '%s | LiinkeaHair Montreal',
  },
  description:
    'LiinkeaHair is a premium hair stylist in Montreal specializing in braids, locs, twists, extensions and natural hair care. Book your appointment with LiinkeaHair today.',
  applicationName: 'LiinkeaHair',
  authors: [{ name: 'LiinkeaHair' }],
  creator: 'LiinkeaHair',
  publisher: 'LiinkeaHair',
  category: 'Hair Salon',
  keywords: [
    'LiinkeaHair',
    'Liinkea Hair',
    'Liinkea',
    'hair stylist Montreal',
    'hairstylist Montreal',
    'Montreal hair stylist',
    'Black hair stylist Montreal',
    'braider Montreal',
    'braids Montreal',
    'box braids Montreal',
    'knotless braids Montreal',
    'locs Montreal',
    'loc retwist Montreal',
    'twists Montreal',
    'natural hair Montreal',
    'hair extensions Montreal',
    'hair salon Montreal',
    'coiffeuse Montréal',
    'tresses Montréal',
    'salon de coiffure Montréal',
  ],
  alternates: {
    canonical: 'https://www.liinkeahair.com',
    languages: {
      'en-CA': 'https://www.liinkeahair.com',
      'fr-CA': 'https://www.liinkeahair.com',
    },
  },
  icons: {
    icon: '/og-image.jpg',
    apple: '/og-image.jpg',
  },
  openGraph: {
    title: 'LiinkeaHair | Hair Stylist in Montreal',
    description:
      'Premium hair stylist in Montreal specializing in braids, locs, twists, extensions and natural hair care.',
    url: 'https://www.liinkeahair.com',
    siteName: 'LiinkeaHair',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'LiinkeaHair — hair stylist in Montreal' }],
    type: 'website',
    locale: 'en_CA',
    alternateLocale: ['fr_CA'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LiinkeaHair | Hair Stylist in Montreal',
    description:
      'Premium hair stylist in Montreal specializing in braids, locs, twists, extensions and natural hair care.',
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
    'Premium hair stylist in Montreal specializing in braids, locs, twists, extensions and natural hair care.',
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
  areaServed: {
    '@type': 'City',
    name: 'Montreal',
  },
  priceRange: '$$',
  currenciesAccepted: 'CAD',
  knowsLanguage: ['en', 'fr'],
  sameAs: [
    'https://www.instagram.com/liinkeahair',
    'https://www.facebook.com/liinkeahair',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Hair Services',
    itemListElement: [
      'Braids',
      'Knotless Braids',
      'Box Braids',
      'Locs & Loc Retwist',
      'Twists',
      'Hair Extensions',
      'Natural Hair Care',
      'Wash & Treatment',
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
