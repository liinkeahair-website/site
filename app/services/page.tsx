import type { Metadata } from 'next'
import ServicesPage from '@/components/services-page'

export const metadata: Metadata = {
  title: 'Services & Tarifs',
  description: 'Découvre tous les services de LiinkeaHair à Montréal : locs, retwist, tresses, extensions, cheveux naturels, lavage, coloration et plus. Tarifs et réservation en ligne.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/services',
  },
  openGraph: {
    title: 'Services & Tarifs | LiinkeaHair Montréal',
    description: 'Tous les services de coiffure de LiinkeaHair à Montréal : locs, retwist, tresses, extensions, cheveux naturels, lavage et coloration.',
    url: 'https://www.liinkeahair.com/services',
  },
}

export default function Page() {
  return <ServicesPage />
}
