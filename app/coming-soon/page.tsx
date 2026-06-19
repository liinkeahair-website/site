"use client"

import Image from "next/image"
import { useEffect, useState } from "react"

export default function ComingSoonPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <main className="min-h-screen bg-[oklch(0.10_0_0)] flex flex-col items-center justify-center px-6 text-center">
      {/* Logo */}
      <div
        className={`transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        {/* Logo image — falls back to text if not present */}
        <div className="mb-8 flex justify-center">
          <Image
            src="/og-image.jpg"
            alt="Liinkea Hair"
            width={90}
            height={90}
            className="rounded-full object-cover border border-[oklch(0.75_0.12_85)]/40"
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = "none"
            }}
          />
        </div>

        {/* Studio name */}
        <p
          className="text-[oklch(0.75_0.12_85)] tracking-[0.35em] text-xs uppercase font-sans font-medium mb-3"
        >
          Liinkea Hair
        </p>

        {/* Headline */}
        <h1 className="font-serif text-4xl md:text-6xl text-[oklch(0.97_0.005_90)] leading-tight tracking-wide mb-5">
          Bientôt disponible
        </h1>

        {/* Divider */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="h-px w-16 bg-[oklch(0.75_0.12_85)]/40" />
          <div className="w-1.5 h-1.5 rounded-full bg-[oklch(0.75_0.12_85)]" />
          <div className="h-px w-16 bg-[oklch(0.75_0.12_85)]/40" />
        </div>

        {/* Subtext */}
        <p className="text-[oklch(0.65_0_0)] font-sans text-sm md:text-base leading-relaxed max-w-sm mx-auto">
          Notre studio se prépare à vous accueillir.<br />
          Quelque chose de beau arrive.
        </p>
      </div>
    </main>
  )
}
