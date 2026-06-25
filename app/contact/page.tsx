import type { Metadata } from 'next'
import ContactPage from '@/components/contact-page'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with LiinkeaHair in Montreal — contact us for bookings, questions, or to learn more about our hair services.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/contact',
  },
  openGraph: {
    title: 'Contact | LiinkeaHair',
    description: 'Get in touch with LiinkeaHair in Montreal — contact us for bookings, questions, or to learn more about our hair services.',
    url: 'https://www.liinkeahair.com/contact',
  },
}

export default function Page() {
  return <ContactPage />
}
