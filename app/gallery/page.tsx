import type { Metadata } from 'next'
import GalleryPage from '@/components/gallery-page'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'See our work — retwist, locs, braids, natural hair, and extensions by LiinkeaHair, a hair stylist in Montreal.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/gallery',
  },
  openGraph: {
    title: 'Gallery | LiinkeaHair',
    description: 'See our work — retwist, locs, braids, natural hair, and extensions by LiinkeaHair, a hair stylist in Montreal.',
    url: 'https://www.liinkeahair.com/gallery',
  },
}

export default function Page() {
  return <GalleryPage />
}
