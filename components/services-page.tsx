"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Search, ArrowRight } from "lucide-react"
import { services, type ServiceCategory } from "@/lib/services"
import { getDepositAmount } from "@/lib/deposits"
import { LanguageProvider, useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Category = { id: ServiceCategory | "all"; labelFr: string; labelEn: string }

const categories: Category[] = [
  { id: "all", labelFr: "Tous", labelEn: "All" },
  { id: "dreads", labelFr: "Dreads & Retwist", labelEn: "Dreads & Retwist" },
  { id: "start-dreads", labelFr: "Débuter tes Dreads", labelEn: "Start Your Dreads" },
  { id: "natural", labelFr: "Cheveux Naturel et Lavage", labelEn: "Natural Hair & Wash" },
  { id: "color", labelFr: "Coloration", labelEn: "Color" },
  { id: "extensions-braids", labelFr: "Extensions (Boho, Fulani, Knotless)", labelEn: "Extensions (Boho, Fulani, Knotless)" },
  { id: "extensions-leaveout", labelFr: "Extensions (Leave-out)", labelEn: "Extensions (Leave-out)" },
  { id: "lavage", labelFr: "Lavage", labelEn: "Wash" },
]

// Example images per category (4 each)
const categoryGalleries: Partial<Record<ServiceCategory, string[]>> = {
  "start-dreads": [
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-710F0F68-F5C3-4374-8411-5BDF044BA0D7-5hRh5hhKgK3FVusIbCHjZqsFbRmBMd.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-ADD677EE-82A8-467C-8681-B19B4B6136F1-YYW7aRJGsSMUIAb6Xmv5L8vY9POGvo.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-9ECF91F5-0294-4DD2-9DCC-C064A2024229-6gMPAJkmZrWsjJxaVAlZOkoTilfZJS.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-5B26D1D0-A77E-4539-B52C-6D3AECCF759A-CHJUjvDrLHNtCeCa1GBj3M1DRTd3kn.jpeg",
  ],
  dreads: [
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-5B26D1D0-A77E-4539-B52C-6D3AECCF759A-a7DMvLkGOl1qygDZ54wGcPxJIZ4VF0.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-F3C2F3AF-FBC1-47BB-B018-19E9728D42C3-OHAST8wp4SrpDy21Da0u2OPHJXG7ty.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-25E3B2F0-16B3-40CB-81F4-D8361FBC01B0-yPt55WRzYdJJsFjotVdtjCYmOR0Jz8.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-707C2438-0BC2-4083-B09E-C72B604F21CD-QzYciNlJQIc2Sl30SKp9xLlNiwXGTK.jpeg",
  ],
  natural: [
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-38543FCE-D12E-4EC7-859F-0398EF563F09-VsfugZ72u5dBvt6TEsfxj8WGn0uDmg.jpeg",
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-BC50CF9A-86E8-41C6-B4F9-8A7AE0ED1682-aMIYMZnNpLNv1abTK62gzOJc3sruuF.jpeg",
  ],
}

function ServicesContent() {
  const { language, t } = useLanguage()
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredServices = useMemo(() => {
    return services.filter(s => {
      const matchesCategory = activeCategory === "all" || s.category === activeCategory
      const matchesSearch =
        searchQuery === "" ||
        s.name[language].toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description[language].toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, language, searchQuery])

  const activeGallery =
    activeCategory !== "all" ? categoryGalleries[activeCategory as ServiceCategory] : undefined

  return (
    <>
      <Navigation />
      <main className="pt-20">
        {/* Hero */}
        <section className="py-12 lg:py-16 bg-champagne">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background border border-border mb-4">
                <Sparkles className="h-4 w-4 text-gold" />
                <span className="text-sm font-medium text-muted-foreground">30+ Services Premium</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-semibold tracking-tight">
                {t("services.title")}
              </h1>
              <p className="mt-4 text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
                {t("services.subtitle")}
              </p>
            </div>
          </div>
        </section>

        {/* Category filter chips + Search */}
        <section className="sticky top-16 lg:top-20 z-40 bg-background border-b border-border py-3">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                    activeCategory === cat.id
                      ? "bg-foreground text-background border-foreground"
                      : "bg-background text-foreground border-border hover:border-foreground/40",
                  )}
                >
                  {language === "fr" ? cat.labelFr : cat.labelEn}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder={language === "fr" ? "Rechercher un service..." : "Search services..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </section>

        {/* Category gallery (when a specific category is selected) */}
        {activeGallery && activeGallery.length > 0 && (
          <section className="py-6 bg-muted">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {activeGallery.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-square overflow-hidden rounded-lg bg-background"
                  >
                    <img
                      src={src || "/placeholder.svg"}
                      alt={`Example ${i + 1}`}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Service list */}
        <section className="py-8 lg:py-10 bg-muted">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            {filteredServices.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-12">
                {language === "fr" ? "Aucun service trouvé" : "No services found"}
              </p>
            ) : (
              <ul className="bg-background border border-border rounded-xl overflow-hidden divide-y divide-border">
                {filteredServices.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/booking?service=${service.id}`}
                      className="group flex items-center justify-between gap-3 px-4 sm:px-5 py-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm sm:text-base text-foreground">
                            {service.name[language]}
                          </span>
                          {service.depositRequired && (
                            <Badge className="bg-gold/10 text-gold-dark border-gold/20 text-[10px] sm:text-xs whitespace-nowrap">
                              {language === "fr" ? "Dépôt" : "Deposit"} {getDepositAmount(service.category, service.depositAmount).toFixed(0)}$
                            </Badge>
                          )}
                        </div>
                        {service.description?.[language] && (
                          <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2">
                            {service.description[language]}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                          {service.priceOnRequest
                            ? (language === "fr" ? "Prix sur demande" : "Price on request")
                            : service.priceTo
                              ? `${service.priceFrom}$ – ${service.priceTo}$`
                              : service.priceExact
                                ? `${service.priceFrom}$`
                                : `À partir de ${service.priceFrom}$`}
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Booking Policy */}
        <section className="py-10 bg-foreground text-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-xl sm:text-2xl font-serif font-semibold mb-3">
              {language === "fr" ? "Politique de Réservation" : "Booking Policy"}
            </h3>
            <p className="text-background/80 text-sm sm:text-base leading-relaxed">
              {t("booking.policy")}
            </p>
            <Button
              asChild
              size="lg"
              className="mt-5 bg-gold text-foreground hover:bg-gold-light"
            >
              <Link href="/booking">
                {t("hero.cta.book")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export default function ServicesPage() {
  return (
    <LanguageProvider>
      <ServicesContent />
    </LanguageProvider>
  )
}
