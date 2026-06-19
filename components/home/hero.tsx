"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"

const heroImages = [
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Left-1wHv1qwb3HjSqBkMaAsLvVzv0UikFo.jpeg",
    alt: "Couple wearing locs and braided ponytail"
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Middle-RQy9syXT32BHJyx7O71lCEQfulubhX.jpeg",
    alt: "Young girl with sleek braided ponytail"
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Right-q8fQNo8Rw2PpIJBT0jyna8wSlLHHet.jpeg",
    alt: "Long honey-blonde knotless braids"
  }
]

export function Hero() {
  const { language, t } = useLanguage()

  return (
    <section className="relative min-h-screen flex items-end pb-20 lg:pb-32 overflow-hidden">
      {/* Background Image Grid */}
      <div className="absolute inset-0 grid grid-cols-2 lg:grid-cols-3">
        {heroImages.map((image, index) => (
          <div 
            key={index} 
            className={`relative overflow-hidden ${index === 1 ? "hidden lg:block" : ""}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover"
              priority={index === 0}
              sizes="(max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-foreground/40" />
          </div>
        ))}
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/60 to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-3xl">
          {/* Tagline */}
          <p className="text-gold text-xs sm:text-sm tracking-[0.3em] uppercase mb-6 lg:mb-8">
            Montreal &middot; {language === "fr" ? "Depuis 2015" : "Est. 2015"}
          </p>

          {/* Title */}
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-7xl xl:text-8xl font-light text-background leading-[0.95] tracking-tight">
            {language === "fr" ? (
              <>
                L&apos;Art de la<br />
                <span className="italic">Coiffure</span>
              </>
            ) : (
              <>
                The Art of<br />
                <span className="italic">Hair</span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="mt-8 text-background/70 text-lg sm:text-xl leading-relaxed max-w-lg font-light">
            {language === "fr" 
              ? "Spécialiste des tresses, locs et coiffures protectrices. Une expérience sur mesure pour sublimer votre beauté naturelle."
              : "Specialist in braids, locs and protective styles. A bespoke experience to enhance your natural beauty."
            }
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-start gap-4 mt-10 lg:mt-12">
            <Button 
              asChild 
              className="rounded-none px-8 h-14 text-xs tracking-[0.2em] uppercase bg-gold text-foreground hover:bg-gold-light"
            >
              <Link href="/booking">
                {t("hero.cta.book")}
                <ArrowRight className="ml-3 h-4 w-4" />
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              className="rounded-none px-8 h-14 text-xs tracking-[0.2em] uppercase border-background/30 text-background bg-transparent hover:bg-background/10 hover:text-background"
            >
              <Link href="/services">
                {t("hero.cta.services")}
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="hidden lg:flex items-center gap-16 mt-20 pt-10 border-t border-background/20">
          <div>
            <p className="font-serif text-4xl text-background">10+</p>
            <p className="text-xs text-background/50 tracking-widest uppercase mt-2">
              {language === "fr" ? "Années d'expertise" : "Years of expertise"}
            </p>
          </div>
          <div className="w-px h-12 bg-background/20" />
          <div>
            <p className="font-serif text-4xl text-background">500+</p>
            <p className="text-xs text-background/50 tracking-widest uppercase mt-2">
              {language === "fr" ? "Clients satisfaits" : "Happy clients"}
            </p>
          </div>
          <div className="w-px h-12 bg-background/20" />
          <div>
            <p className="font-serif text-4xl text-background">5.0</p>
            <p className="text-xs text-background/50 tracking-widest uppercase mt-2">
              {language === "fr" ? "Note moyenne" : "Average rating"}
            </p>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[10px] text-background/40 tracking-widest uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-background/40 to-transparent" />
      </div>
    </section>
  )
}
