"use client"

import { Star, Quote } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n"

const testimonials = [
  {
    name: "Marie-Claire D.",
    service: "Loc Retwist",
    rating: 5,
    text: {
      fr: "Un service exceptionnel! Mes locs n'ont jamais été aussi beaux. L'attention aux détails est remarquable.",
      en: "Exceptional service! My locs have never looked so beautiful. The attention to detail is remarkable."
    }
  },
  {
    name: "Vanessa T.",
    service: "Box Braids",
    rating: 5,
    text: {
      fr: "Professionnalisme et talent incroyable. Je recommande à 100%! Le résultat dépasse mes attentes.",
      en: "Incredible professionalism and talent. I recommend 100%! The result exceeds my expectations."
    }
  },
  {
    name: "Isabelle M.",
    service: "Silk Press",
    rating: 5,
    text: {
      fr: "Mon silk press a duré plus de deux semaines! Qualité premium et ambiance luxueuse.",
      en: "My silk press lasted over two weeks! Premium quality and luxurious atmosphere."
    }
  },
  {
    name: "Stephanie L.",
    service: "Passion Twists",
    rating: 5,
    text: {
      fr: "Le meilleur salon pour les cheveux texturés à Montréal. Service VIP vraiment avantageux.",
      en: "The best salon for textured hair in Montreal. VIP service is truly beneficial."
    }
  }
]

export function Testimonials() {
  const { language, t } = useLanguage()

  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight">
            {t("testimonials.title")}
          </h2>
          <div className="flex items-center justify-center gap-1 mt-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-6 w-6 text-gold fill-gold" />
            ))}
          </div>
          <p className="text-muted-foreground mt-2">5.0 / 5 basé sur 200+ avis</p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index}
              className="border-border hover:border-gold/30 transition-colors"
            >
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-gold/30 mb-4" />
                <p className="text-foreground leading-relaxed mb-6">
                  {testimonial.text[language]}
                </p>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-gold fill-gold" />
                  ))}
                </div>
                <div>
                  <p className="font-medium text-foreground">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.service}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
