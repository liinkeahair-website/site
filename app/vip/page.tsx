"use client"

import Link from "next/link"
import { Crown, Check, Sparkles, ArrowRight } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const vipTiers = [
  {
    id: 'gold',
    name: { fr: 'Gold', en: 'Gold' },
    threshold: 500,
    color: 'from-amber-400 to-amber-600',
    benefits: {
      fr: [
        '10% de réduction sur tous les services',
        'Réservation prioritaire',
        '1.5x points de fidélité',
        'Accès aux offres exclusives'
      ],
      en: [
        '10% off all services',
        'Priority booking',
        '1.5x loyalty points',
        'Access to exclusive offers'
      ]
    }
  },
  {
    id: 'platinum',
    name: { fr: 'Platinum', en: 'Platinum' },
    threshold: 1500,
    color: 'from-slate-400 to-slate-600',
    featured: true,
    benefits: {
      fr: [
        '15% de réduction sur tous les services',
        'Réservation prioritaire 48h à l\'avance',
        '2x points de fidélité',
        'Un soin gratuit par trimestre',
        'Accès aux événements VIP'
      ],
      en: [
        '15% off all services',
        '48h priority booking',
        '2x loyalty points',
        'One free treatment per quarter',
        'Access to VIP events'
      ]
    }
  },
  {
    id: 'diamond',
    name: { fr: 'Diamond', en: 'Diamond' },
    threshold: 5000,
    color: 'from-cyan-400 to-cyan-600',
    benefits: {
      fr: [
        '20% de réduction sur tous les services',
        'Réservation prioritaire 72h + créneaux exclusifs',
        '3x points de fidélité',
        'Un service gratuit par mois',
        'Service à domicile gratuit',
        'Produits exclusifs offerts'
      ],
      en: [
        '20% off all services',
        '72h priority booking + exclusive slots',
        '3x loyalty points',
        'One free service per month',
        'Free home service',
        'Complimentary exclusive products'
      ]
    }
  }
]

export default function VIPPage() {
  const { language, t } = useLanguage()

  return (
    <>
      <Navigation />
      <main className="pt-20">
        {/* Hero Section */}
        <section className="py-16 lg:py-24 bg-gradient-to-br from-foreground via-charcoal to-foreground text-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/20 border border-gold/30 mb-6">
              <Crown className="h-4 w-4 text-gold" />
              <span className="text-sm font-medium text-gold">Programme Exclusif</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-semibold mb-6">
              {language === 'fr' ? 'Programme VIP' : 'VIP Program'}
            </h1>
            <p className="text-lg text-background/70 max-w-2xl mx-auto mb-8 text-pretty">
              {language === 'fr' 
                ? 'Rejoignez notre cercle exclusif et profitez d\'avantages exceptionnels. Plus vous dépensez, plus vos récompenses grandissent.'
                : 'Join our exclusive circle and enjoy exceptional benefits. The more you spend, the greater your rewards.'}
            </p>
            <Button asChild size="lg" className="bg-gold text-foreground hover:bg-gold-light">
              <Link href="/auth/sign-up">
                {language === 'fr' ? 'Rejoindre maintenant' : 'Join now'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-champagne">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-serif font-semibold mb-4">
                {language === 'fr' ? 'Comment ça marche' : 'How it works'}
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {language === 'fr'
                  ? 'Votre statut VIP est basé sur vos dépenses totales. Plus vous réservez, plus vous montez en niveau.'
                  : 'Your VIP status is based on total spending. The more you book, the higher you climb.'}
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-serif font-bold text-gold">1</span>
                </div>
                <h3 className="font-semibold mb-2">
                  {language === 'fr' ? 'Créez un compte' : 'Create an account'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'fr' 
                    ? 'Inscrivez-vous gratuitement et commencez à accumuler des points'
                    : 'Sign up for free and start earning points'}
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-serif font-bold text-gold">2</span>
                </div>
                <h3 className="font-semibold mb-2">
                  {language === 'fr' ? 'Réservez des services' : 'Book services'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'fr'
                    ? 'Chaque dollar dépensé vous rapproche du niveau supérieur'
                    : 'Every dollar spent brings you closer to the next tier'}
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-serif font-bold text-gold">3</span>
                </div>
                <h3 className="font-semibold mb-2">
                  {language === 'fr' ? 'Profitez des avantages' : 'Enjoy benefits'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'fr'
                    ? 'Réductions, services gratuits et attention prioritaire'
                    : 'Discounts, free services, and priority attention'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tiers */}
        <section className="py-16 lg:py-24 bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-serif font-semibold mb-4">
                {language === 'fr' ? 'Niveaux VIP' : 'VIP Tiers'}
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {vipTiers.map((tier) => (
                <Card 
                  key={tier.id} 
                  className={`relative overflow-hidden ${tier.featured ? 'border-2 border-gold shadow-xl' : ''}`}
                >
                  {tier.featured && (
                    <div className="absolute top-0 right-0 bg-gold text-foreground text-xs font-semibold px-3 py-1">
                      {language === 'fr' ? 'Populaire' : 'Popular'}
                    </div>
                  )}
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${tier.color} mx-auto mb-4 flex items-center justify-center`}>
                      <Crown className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="font-serif text-2xl">{tier.name[language]}</CardTitle>
                    <CardDescription>
                      ${tier.threshold}+ {language === 'fr' ? 'dépensés' : 'spent'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {tier.benefits[language].map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-gold flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Points System */}
        <section className="py-16 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <Sparkles className="h-8 w-8 text-gold mx-auto mb-4" />
              <h2 className="text-3xl font-serif font-semibold mb-4">
                {language === 'fr' ? 'Programme de Points' : 'Points Program'}
              </h2>
              <p className="text-muted-foreground">
                {language === 'fr'
                  ? 'Gagnez des points à chaque visite et échangez-les contre des récompenses'
                  : 'Earn points with every visit and redeem them for rewards'}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">
                    {language === 'fr' ? 'Gagner des points' : 'Earning points'}
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 10 points / $1 {language === 'fr' ? 'dépensé' : 'spent'}</li>
                    <li>• 250 points {language === 'fr' ? 'à l\'inscription' : 'on signup'}</li>
                    <li>• 500 points {language === 'fr' ? 'par parrainage' : 'per referral'}</li>
                    <li>• {language === 'fr' ? 'Multiplicateur VIP jusqu\'à 3x' : 'VIP multiplier up to 3x'}</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">
                    {language === 'fr' ? 'Échanger des points' : 'Redeeming points'}
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 500 points = $5 {language === 'fr' ? 'de réduction' : 'discount'}</li>
                    <li>• 1000 points = $10 {language === 'fr' ? 'de réduction' : 'discount'}</li>
                    <li>• 2500 points = {language === 'fr' ? 'Soin gratuit' : 'Free treatment'}</li>
                    <li>• 5000 points = {language === 'fr' ? 'Service premium gratuit' : 'Free premium service'}</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-foreground text-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Crown className="h-12 w-12 text-gold mx-auto mb-6" />
            <h2 className="text-3xl font-serif font-semibold mb-4">
              {language === 'fr' ? 'Prêt à devenir VIP?' : 'Ready to go VIP?'}
            </h2>
            <p className="text-background/70 mb-8 max-w-lg mx-auto">
              {language === 'fr'
                ? 'Créez votre compte aujourd\'hui et commencez à profiter des avantages exclusifs dès votre première visite.'
                : 'Create your account today and start enjoying exclusive benefits from your very first visit.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="bg-gold text-foreground hover:bg-gold-light">
                <Link href="/auth/sign-up">
                  {language === 'fr' ? 'Créer un compte' : 'Create account'}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10">
                <Link href="/booking">
                  {language === 'fr' ? 'Réserver maintenant' : 'Book now'}
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
