import type { Metadata } from 'next'
import BookingPage from '@/components/booking-page'

export const metadata: Metadata = {
  title: 'Book an Appointment',
  description: 'Book your hair appointment with LiinkeaHair in Montreal — dreads, braids, extensions, natural hair, and more.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/booking',
  },
  openGraph: {
    title: 'Book an Appointment | LiinkeaHair',
    description: 'Book your hair appointment with LiinkeaHair in Montreal — dreads, braids, extensions, natural hair, and more.',
    url: 'https://www.liinkeahair.com/booking',
  },
}

export default function Page() {
  return <BookingPage />
}
