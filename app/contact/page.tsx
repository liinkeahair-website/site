import type { Metadata } from 'next'
import ContactPage from '@/components/contact-page'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Liinkea Hair in Montreal — contact us for bookings, questions, or to learn more about our services.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/contact',
  },
  openGraph: {
    title: 'Contact | Liinkea Hair',
    description: 'Get in touch with Liinkea Hair in Montreal — contact us for bookings, questions, or to learn more about our services.',
    url: 'https://www.liinkeahair.com/contact',
  },
}

export default function Page() {
  return <ContactPage />
}
