import type { Metadata } from 'next'
import GalleryPage from '@/components/gallery-page'

export const metadata: Metadata = {
  title: 'Galerie',
  description: 'Découvre nos réalisations — retwist, locs, tresses, cheveux naturels et extensions par LiinkeaHair, coiffeuse à Montréal.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/gallery',
  },
  openGraph: {
    title: 'Galerie | LiinkeaHair Montréal',
    description: 'Nos réalisations — retwist, locs, tresses, cheveux naturels et extensions par LiinkeaHair, coiffeuse à Montréal.',
    url: 'https://www.liinkeahair.com/gallery',
  },
}

export default function Page() {
  return <GalleryPage />
}
