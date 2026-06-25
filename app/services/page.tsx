import type { Metadata } from 'next'
import ServicesPage from '@/components/services-page'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Browse all hair services at LiinkeaHair — dreads, retwist, braids, extensions, natural hair, wash, and colour by a Montreal hair stylist.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/services',
  },
  openGraph: {
    title: 'Services | LiinkeaHair',
    description: 'Browse all hair services at LiinkeaHair — dreads, retwist, braids, extensions, natural hair, wash, and colour by a Montreal hair stylist.',
    url: 'https://www.liinkeahair.com/services',
  },
}

export default function Page() {
  return <ServicesPage />
}
