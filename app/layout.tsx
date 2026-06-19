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
  title: 'Liinkea Hair | Premium Hair Studio Montreal',
  description: 'Luxury braids, locs, twists and hair treatments in Montreal. Book your premium hair experience today.',
  icons: {
    icon: '/og-image.jpg',
    apple: '/og-image.jpg',
  },
  openGraph: {
    title: 'Liinkea Hair | Premium Hair Studio Montreal',
    description: 'Luxury braids, locs, twists and hair treatments in Montreal.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Liinkea Hair | Premium Hair Studio Montreal',
    description: 'Luxury braids, locs, twists and hair treatments in Montreal.',
    images: ['/og-image.jpg'],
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
        <Providers>
          {children}
        </Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
