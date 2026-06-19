"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"

const galleryImages = [
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Left-1wHv1qwb3HjSqBkMaAsLvVzv0UikFo.jpeg",
    alt: "Couple wearing locs and braided ponytail",
    category: { fr: "Locs", en: "Locs" }
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Middle-RQy9syXT32BHJyx7O71lCEQfulubhX.jpeg",
    alt: "Young girl with sleek braided ponytail",
    category: { fr: "Tresses", en: "Braids" }
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Right-q8fQNo8Rw2PpIJBT0jyna8wSlLHHet.jpeg",
    alt: "Long honey-blonde knotless braids",
    category: { fr: "Tresses", en: "Braids" }
  }
]

export function GalleryPreview() {
  const { language, t } = useLanguage()

  return (
    <section className="py-32 lg:py-40 bg-foreground text-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <p className="text-gold text-xs tracking-[0.3em] uppercase mb-4">
              {language === "fr" ? "Galerie" : "Gallery"}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight">
              {language === "fr" ? (
                <>Notre <span className="italic">travail</span></>
              ) : (
                <>Our <span className="italic">work</span></>
              )}
            </h2>
          </div>
          <Button 
            asChild 
            variant="outline" 
            className="rounded-none px-8 h-12 text-xs tracking-[0.2em] uppercase border-background/30 text-background bg-transparent hover:bg-background hover:text-foreground self-start lg:self-auto"
          >
            <Link href="/gallery">
              {language === "fr" ? "Voir la galerie" : "View gallery"}
              <ArrowRight className="ml-3 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* 3-image grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {galleryImages.map((image, index) => (
            <Link
              key={index}
              href="/gallery"
              className="group relative overflow-hidden"
            >
              <div className="relative aspect-[3/4]">
                <Image
                  src={image.src || "/placeholder.svg"}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-colors duration-500" />

                <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-6">
                  <span className="inline-block px-4 py-2 bg-background text-foreground text-[10px] tracking-[0.2em] uppercase opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    {image.category[language]}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
