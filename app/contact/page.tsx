import type { Metadata } from 'next'
import ContactPage from '@/components/contact-page'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contacte LiinkeaHair à Montréal — pour tes réservations, questions ou pour en savoir plus sur nos services de coiffure.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/contact',
  },
  openGraph: {
    title: 'Contact | LiinkeaHair Montréal',
    description: 'Contacte LiinkeaHair à Montréal — pour tes réservations, questions ou pour en savoir plus sur nos services de coiffure.',
    url: 'https://www.liinkeahair.com/contact',
  },
}

export default function Page() {
  return <ContactPage />
}
