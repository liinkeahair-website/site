"use client"

import { Award, Heart, Shield, Crown } from "lucide-react"
import { useLanguage } from "@/lib/i18n"

const features = [
  {
    icon: Award,
    titleKey: "why.expertise.title",
    descKey: "why.expertise.desc"
  },
  {
    icon: Shield,
    titleKey: "why.products.title",
    descKey: "why.products.desc"
  },
  {
    icon: Heart,
    titleKey: "why.care.title",
    descKey: "why.care.desc"
  },
  {
    icon: Crown,
    titleKey: "why.vip.title",
    descKey: "why.vip.desc"
  }
]

export function WhyUs() {
  const { t } = useLanguage()

  return (
    <section className="py-20 lg:py-28 bg-foreground text-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight">
            {t("why.title")}
          </h2>
          <div className="w-16 h-1 bg-gold mx-auto mt-6" />
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="text-center group"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/20 text-gold mb-6 transition-colors group-hover:bg-gold group-hover:text-foreground">
                <feature.icon className="h-7 w-7" />
              </div>
              <h3 className="font-serif font-semibold text-xl mb-3">
                {t(feature.titleKey)}
              </h3>
              <p className="text-background/70 leading-relaxed">
                {t(feature.descKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
