import type { Metadata } from 'next'
import BookingPage from '@/components/booking-page'
import BookingComingSoon from '@/components/booking-coming-soon'

export const metadata: Metadata = {
  title: 'Réservation en ligne',
  description: 'Réserve ton rendez-vous avec LiinkeaHair à Montréal — locs, tresses, extensions, cheveux naturels et plus. Réservation en ligne simple et rapide.',
  alternates: {
    canonical: 'https://www.liinkeahair.com/booking',
  },
  openGraph: {
    title: 'Réservation en ligne | LiinkeaHair Montréal',
    description: 'Réserve ton rendez-vous avec LiinkeaHair à Montréal — locs, tresses, extensions, cheveux naturels et plus.',
    url: 'https://www.liinkeahair.com/booking',
  },
}

// Bookings open July 10, 2026 (Montreal time — UTC-4)
const BOOKING_OPEN_DATE = new Date('2026-07-10T00:00:00-04:00')

export default function Page() {
  const now = new Date()
  if (now < BOOKING_OPEN_DATE) {
    return <BookingComingSoon openDate={BOOKING_OPEN_DATE} />
  }
  return <BookingPage />
}
