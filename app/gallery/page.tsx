"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { LanguageProvider, useLanguage } from "@/lib/i18n"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

const galleryImages = [
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/79e3d301-e344-431a-bc8f-7315a4e5526f.jpeg",
    title: { en: "Retwist — Diamond Pattern", fr: "Retwist — Motif Diamant" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9ef19454-9b00-4f90-8da7-38b449bb72ea.jpeg",
    title: { en: "Two-Strand Twists", fr: "Vanilles Deux Brins" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4dfb3fba-40ed-4bd2-ae5e-71a1f077195c.jpeg",
    title: { en: "Locs Updo Bun", fr: "Dreads Chignon" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8f49f68f-b287-4358-b0be-4db195b140fe.jpeg",
    title: { en: "Natural Hair Wash", fr: "Soin Lavage Naturel" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/067e003b-a45e-436d-b21b-1a56003bc8a9.jpeg",
    title: { en: "Silk Press", fr: "Silk Press" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/b8dabce8-8a4f-4f04-8dc0-a1e662c44675.jpeg",
    title: { en: "Retwist — Overhead View", fr: "Retwist — Vue du Dessus" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/e3bd8818-b2bb-4fb6-91d0-c979d2e83aab.jpeg",
    title: { en: "Retwist Close-Up", fr: "Retwist Gros Plan" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/14c01ba8-6b0d-4e6a-a748-8d5658903e6b.jpeg",
    title: { en: "Retwist — Side Profile", fr: "Retwist — Profil" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/b01dd6c8-04f3-4de5-8cf0-46f48afa7233.jpeg",
    title: { en: "Retwist — Roots Detail", fr: "Retwist — Détail Racines" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60780bb7-b775-4047-9ef9-23972e86fdef.jpeg",
    title: { en: "Long Retwist Locs", fr: "Dreads Longues Retwist" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ecf0fbf0-fc06-47f8-a278-535326b42a43.jpeg",
    title: { en: "Starter Locs Updo", fr: "Début Dreads Chignon" },
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/82d1aaa1-3551-4f1b-87f5-2e784f126dd1.jpeg",
    title: { en: "Retwist — Top View", fr: "Retwist — Vue Haute" },
  },
]

function GalleryContent() {
  const { language, t } = useLanguage()
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  const navigate = (direction: "prev" | "next") => {
    if (selectedImage === null) return
    if (direction === "prev") {
      setSelectedImage(selectedImage > 0 ? selectedImage - 1 : galleryImages.length - 1)
    } else {
      setSelectedImage(selectedImage < galleryImages.length - 1 ? selectedImage + 1 : 0)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-24 pb-20">
        {/* Header */}
        <section className="py-16 text-center px-4">
          <p className="text-[#c9a84c] text-xs tracking-[0.3em] uppercase mb-3">
            {language === "fr" ? "Notre travail" : "Our work"}
          </p>
          <h1 className="font-serif text-4xl md:text-6xl font-light text-foreground text-balance">
            {language === "fr" ? "Galerie" : "Gallery"}
          </h1>
        </section>

        {/* Masonry grid */}
        <section className="px-4 md:px-8 max-w-7xl mx-auto">
          <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-2 space-y-2">
            {galleryImages.map((image, index) => (
              <div
                key={index}
                className="break-inside-avoid relative group cursor-pointer overflow-hidden"
                onClick={() => setSelectedImage(index)}
              >
                <img
                  src={image.src}
                  alt={image.title[language]}
                  className="w-full block object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Lightbox */}
      <Dialog open={selectedImage !== null} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-3xl w-full bg-black border-none p-0 overflow-hidden">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-3 right-3 z-50 text-white/60 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {selectedImage !== null && (
            <div className="relative flex items-center justify-center min-h-[60vh]">
              <img
                src={galleryImages[selectedImage].src}
                alt={galleryImages[selectedImage].title[language]}
                className="max-h-[85vh] w-auto max-w-full object-contain"
              />

              <button
                onClick={() => navigate("prev")}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 rounded-full p-2 transition-colors"
                aria-label="Previous"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>

              <button
                onClick={() => navigate("next")}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 rounded-full p-2 transition-colors"
                aria-label="Next"
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
                <p className="text-white/40 text-xs tracking-widest">
                  {selectedImage + 1} / {galleryImages.length}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  )
}

export default function GalleryPage() {
  return (
    <LanguageProvider>
      <GalleryContent />
    </LanguageProvider>
  )
}
