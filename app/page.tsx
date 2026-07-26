import type { Metadata } from 'next'
import { HomeClient } from "@/components/home/home-client"

export const metadata: Metadata = {
  title: 'LiinkeaHair | Coiffeuse à Montréal — Tresses, Locs & Cheveux Naturels',
  description:
    'LiinkeaHair, coiffeuse à Montréal spécialisée en tresses, locs, twists, extensions et soins pour cheveux naturels. Réserve ton rendez-vous en ligne dès aujourd\'hui.',
  alternates: {
    canonical: 'https://www.liinkeahair.com',
  },
}

export default function Home() {
  return <HomeClient />
}
