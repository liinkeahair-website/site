import type { Metadata } from 'next'
import ServicesPage from '@/components/services-page'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Browse all hair services at Liinkea Hair — dreads, retwist, braids, extensions, natural hair, wash, and colour in Montreal.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/services',
  },
  openGraph: {
    title: 'Services | Liinkea Hair',
    description: 'Browse all hair services at Liinkea Hair — dreads, retwist, braids, extensions, natural hair, wash, and colour in Montreal.',
    url: 'https://www.liinkeahair.com/services',
  },
}

export default function Page() {
  return <ServicesPage />
}
