import type { Metadata } from 'next'
import { HomeClient } from "@/components/home/home-client"

export const metadata: Metadata = {
  title: 'LiinkeaHair | Hair Stylist in Montreal',
  description: 'LiinkeaHair is a premium hair stylist in Montreal offering braids, locs, twists, extensions and natural hair care. Book your appointment with LiinkeaHair today.',
  alternates: {
    canonical: 'https://www.liinkeahair.com',
  },
}

export default function Home() {
  return <HomeClient />
}
