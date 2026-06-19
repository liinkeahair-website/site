"use client"

import Link from "next/link"
import { ArrowRight, GraduationCap, Users, Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n"

export function AcademyPreview() {
  const { t } = useLanguage()

  const courses = [
    {
      title: { fr: "Initiation Locs", en: "Loc Basics" },
      level: { fr: "Débutant", en: "Beginner" },
      icon: GraduationCap
    },
    {
      title: { fr: "Tresses Avancées", en: "Advanced Braids" },
      level: { fr: "Avancé", en: "Advanced" },
      icon: Award
    },
    {
      title: { fr: "Formation Privée", en: "Private Training" },
      level: { fr: "Personnalisé", en: "Custom" },
      icon: Users
    }
  ]

  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Course Cards */}
          <div className="order-2 lg:order-1 grid gap-4">
            {courses.map((course, index) => (
              <Card 
                key={index}
                className="border-border hover:border-gold/30 transition-all hover:shadow-md"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gold/10">
                    <course.icon className="h-6 w-6 text-gold" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-serif font-semibold text-lg text-foreground">
                      {course.title.fr}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {course.level.fr}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20 mb-6">
              <GraduationCap className="h-4 w-4 text-gold" />
              <span className="text-sm font-medium text-gold-dark">{t("academy.coming")}</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold tracking-tight mb-6">
              {t("academy.title")}
            </h2>
            
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {t("academy.subtitle")}. Apprenez les techniques professionnelles directement de nos experts.
            </p>

            <Button 
              asChild 
              variant="outline"
              size="lg"
            >
              <Link href="/academy">
                En savoir plus
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
