"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { getFeaturedServices } from "@/lib/services"

export function ServicesPreview() {
  const { language, t } = useLanguage()
  const featuredServices = getFeaturedServices().slice(0, 4)

  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16 lg:mb-24">
          <div className="max-w-2xl">
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">
              {language === "fr" ? "Excellence" : "Excellence"}
            </p>
            <h2 className="font-serif text-5xl lg:text-7xl font-light tracking-tight leading-[1.1] mb-6">
              {language === "fr" ? (
                <>Des soins <span className="italic">sur mesure</span></>
              ) : (
                <>Bespoke <span className="italic">care</span></>
              )}
            </h2>
            <p className="text-muted-foreground text-base lg:text-lg leading-relaxed max-w-lg">
              {language === "fr" 
                ? "Chaque service est conçu pour sublimer vos cheveux naturels avec une expertise reconnue et des produits premium."
                : "Every service is designed to enhance your natural beauty with recognized expertise and premium products."
              }
            </p>
          </div>
        </div>

        {/* Masonry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 auto-rows-[300px] lg:auto-rows-[320px]">
          {featuredServices.map((service, index) => {
            // Layout pattern: 1st is tall, others are standard
            const isFirstItem = index === 0
            const colSpan = isFirstItem ? "md:col-span-2 lg:col-span-2" : ""
            const rowSpan = isFirstItem ? "md:row-span-2 lg:row-span-2" : ""
            
            return (
              <Link
                key={service.id}
                href={`/booking?service=${service.id}`}
                className={`group relative overflow-hidden bg-muted cursor-pointer ${colSpan} ${rowSpan}`}
              >
                {/* Image */}
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.name[language]}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 bg-muted" />
                )}
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent transition-opacity duration-300 group-hover:from-foreground/90 group-hover:via-foreground/30" />
                
                {/* Content */}
                <div className="absolute inset-0 p-5 lg:p-7 flex flex-col justify-end">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-serif text-lg lg:text-xl font-light text-background leading-tight">
                        {service.name[language]}
                      </h3>
                      <p className="text-background/90 text-xs lg:text-sm line-clamp-2 mt-2">
                        {service.description[language]}
                      </p>
                    </div>
                    
                    {/* CTA Arrow */}
                    <div className="flex items-center justify-between pt-3 border-t border-background/30">
                      <span className="text-gold text-xs tracking-widest uppercase font-medium">
                        {t("services.book")}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-gold group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* View All CTA */}
        <div className="flex justify-center mt-16 lg:mt-20">
          <Button 
            asChild 
            variant="outline" 
            className="rounded-none px-8 lg:px-12 h-12 lg:h-14 text-xs tracking-[0.15em] uppercase border-foreground/20 hover:bg-foreground hover:text-background transition-colors"
          >
            <Link href="/services">
              {language === "fr" ? "Tous les services" : "All services"}
              <ArrowRight className="ml-3 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
