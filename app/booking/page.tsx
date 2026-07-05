import type { Metadata } from 'next'
import BookingPage from '@/components/booking-page'
import BookingComingSoon from '@/components/booking-coming-soon'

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

// Bookings open July 10, 2025 (Montreal time — UTC-4)
const BOOKING_OPEN_DATE = new Date('2025-07-10T00:00:00-04:00')

export default function Page() {
  const now = new Date()
  if (now < BOOKING_OPEN_DATE) {
    return <BookingComingSoon openDate={BOOKING_OPEN_DATE} />
  }
  return <BookingPage />
}
