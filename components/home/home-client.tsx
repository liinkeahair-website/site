"use client"

import { LanguageProvider } from "@/lib/i18n"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Hero } from "@/components/home/hero"
import { ServicesPreview } from "@/components/home/services-preview"
import { WhyUs } from "@/components/home/why-us"
import { GalleryPreview } from "@/components/home/gallery-preview"
import { Testimonials } from "@/components/home/testimonials"
import { BookingInfo } from "@/components/home/booking-info"
import { AcademyPreview } from "@/components/home/academy-preview"
import { CTASection } from "@/components/home/cta-section"

export function HomeClient() {
  return (
    <LanguageProvider>
      <Navigation />
      <main>
        <Hero />
        <ServicesPreview />
        <WhyUs />
        <GalleryPreview />
        <Testimonials />
        <BookingInfo />
        <AcademyPreview />
        <CTASection />
      </main>
      <Footer />
    </LanguageProvider>
  )
}
