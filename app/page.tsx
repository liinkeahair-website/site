import type { Metadata } from 'next'
import { HomeClient } from "@/components/home/home-client"

export const metadata: Metadata = {
  title: 'Liinkea Hair | Premium Hair Studio Montreal',
  description: 'Luxury braids, locs, twists and hair treatments in Montreal. Book your premium hair experience today with Liinkea Hair.',
  alternates: {
    canonical: 'https://www.liinkeahair.com',
  },
}

export default function Home() {
  return <HomeClient />
}
