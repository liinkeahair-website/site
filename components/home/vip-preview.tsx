"use client"

import Link from "next/link"
import { ArrowRight, Crown, Percent, Calendar, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"

export function VIPPreview() {
  const { t } = useLanguage()

  const benefits = [
    { icon: Calendar, text: { fr: "Réservation prioritaire", en: "Priority booking" } },
    { icon: Percent, text: { fr: "15% sur les retwists", en: "15% off retwists" } },
    { icon: Gift, text: { fr: "Produits offerts", en: "Free products" } },
  ]

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-br from-foreground via-charcoal to-foreground text-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/20 border border-gold/30 mb-6">
              <Crown className="h-4 w-4 text-gold" />
              <span className="text-sm font-medium text-gold">{t("vip.title")}</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight mb-6">
              Rejoignez le<br />
              <span className="text-gold">Cercle VIP</span>
            </h2>
            
            <p className="text-lg text-background/70 leading-relaxed mb-8 max-w-lg">
              {t("vip.subtitle")}. Accédez à des tarifs préférentiels et des avantages exclusifs réservés à nos membres les plus fidèles.
            </p>

            {/* Benefits */}
            <div className="space-y-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gold/20">
                    <benefit.icon className="h-5 w-5 text-gold" />
                  </div>
                  <span className="text-background/90">{benefit.text.fr}</span>
                </div>
              ))}
            </div>

            <Button 
              asChild 
              size="lg"
              className="bg-gold text-foreground hover:bg-gold-light"
            >
              <Link href="/vip">
                {t("vip.join")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* VIP Card Visual */}
          <div className="relative">
            <div className="relative bg-gradient-to-br from-gold via-gold-light to-gold rounded-2xl p-8 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="absolute top-4 right-4">
                <Crown className="h-8 w-8 text-foreground/80" />
              </div>
              <div className="mb-12">
                <p className="text-foreground/60 text-sm font-medium uppercase tracking-wider">Membre VIP</p>
                <p className="text-foreground text-2xl font-serif font-semibold mt-1">Liinkea Hair</p>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-foreground/60 text-xs uppercase tracking-wider">Titulaire</p>
                  <p className="text-foreground font-medium mt-1">Votre Nom</p>
                </div>
                <div className="text-right">
                  <p className="text-foreground/60 text-xs uppercase tracking-wider">Statut</p>
                  <p className="text-foreground font-semibold mt-1">GOLD</p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-foreground/20 rounded-b-2xl" />
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-gold/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-gold/5 rounded-full blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  )
}
