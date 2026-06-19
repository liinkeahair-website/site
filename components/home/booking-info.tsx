"use client"

import Link from "next/link"
import { ArrowRight, CreditCard, Banknote, Shield, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n"

export function BookingInfo() {
  const { t } = useLanguage()

  return (
    <section className="py-20 lg:py-28 bg-champagne">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight mb-6">
              Réservation<br />
              <span className="text-gold-dark">Simple & Sécurisée</span>
            </h2>
            
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {t("booking.policy")}
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background flex-shrink-0">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Dépôt selon le service</h4>
                  <p className="text-sm text-muted-foreground">Déduit du prix final de votre service</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background flex-shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Annulation 24h</h4>
                  <p className="text-sm text-muted-foreground">Annulez jusqu&apos;à 24h avant sans frais</p>
                </div>
              </div>
            </div>

            <Button 
              asChild 
              size="lg"
              className="bg-foreground text-background hover:bg-foreground/90"
            >
              <Link href="/booking">
                {t("hero.cta.book")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Payment Methods */}
          <div className="space-y-4">
            <Card className="border-border hover:border-gold/30 transition-colors">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gold/10">
                  <CreditCard className="h-6 w-6 text-gold" />
                </div>
                <div className="flex-1">
                  <h4 className="font-serif font-semibold text-lg text-foreground">
                    {t("booking.payment.card")}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Paiement sécurisé par carte. Confirmation instantanée de votre rendez-vous.
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Confirmé</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border hover:border-gold/30 transition-colors">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gold/10">
                  <Banknote className="h-6 w-6 text-gold" />
                </div>
                <div className="flex-1">
                  <h4 className="font-serif font-semibold text-lg text-foreground">
                    {t("booking.payment.etransfer")}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Virement Interac accepté. Votre rendez-vous sera confirmé après réception.
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="px-2 py-1 text-xs bg-amber-100 text-amber-700 rounded-full">En attente</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
