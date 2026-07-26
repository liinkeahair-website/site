"use client"

import Link from "next/link"
import { ArrowRight, Phone, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"

export function CTASection() {
  const { t } = useLanguage()

  return (
    <section className="py-20 lg:py-28 bg-gold">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight text-foreground mb-6">
          Prêt(e) pour votre<br />transformation ?
        </h2>
        
        <p className="text-lg text-foreground/80 leading-relaxed mb-8 max-w-2xl mx-auto">
          Réservez votre rendez-vous dès maintenant et découvrez l&apos;expérience Liinkea Hair.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Button 
            asChild 
            size="lg"
            className="w-full sm:w-auto bg-foreground text-background hover:bg-foreground/90 text-base px-8"
          >
            <Link href="/booking">
              {t("hero.cta.book")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button 
            asChild 
            variant="outline" 
            size="lg"
            className="w-full sm:w-auto border-foreground text-foreground hover:bg-foreground hover:text-background text-base px-8"
          >
            <Link href="/contact">
              {t("nav.contact")}
            </Link>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-foreground/80">
          <a href="tel:+15149091658" className="flex items-center gap-2 hover:text-foreground transition-colors">
            <Phone className="h-4 w-4" />
            <span>(514) 909-1658</span>
          </a>
          <span className="hidden sm:block">|</span>
          <a href="mailto:liinkea_hair@hotmail.com" className="flex items-center gap-2 hover:text-foreground transition-colors">
            <Mail className="h-4 w-4" />
            <span>liinkea_hair@hotmail.com</span>
          </a>
        </div>
      </div>
    </section>
  )
}
