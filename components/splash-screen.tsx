"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

export function SplashScreen() {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible")

  useEffect(() => {
    // Start fade-out after 2.2s
    const fadeTimer = setTimeout(() => setPhase("fading"), 2200)
    // Remove from DOM after fade completes
    const goneTimer = setTimeout(() => setPhase("gone"), 3000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(goneTimer)
    }
  }, [])

  if (phase === "gone") return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0a0a]"
      style={{
        transition: "opacity 0.8s ease-out",
        opacity: phase === "fading" ? 0 : 1,
        pointerEvents: phase === "fading" ? "none" : "auto",
      }}
    >
      {/* Animated gold ring */}
      <div
        className="absolute rounded-full border border-[#c9a84c]/20"
        style={{
          width: 340,
          height: 340,
          animation: "ringPulse 2s ease-out forwards",
        }}
      />
      <div
        className="absolute rounded-full border border-[#c9a84c]/10"
        style={{
          width: 440,
          height: 440,
          animation: "ringPulse 2s ease-out 0.3s forwards",
        }}
      />

      {/* Logo */}
      <div
        style={{
          animation: "logoReveal 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both",
        }}
      >
        <Image
          src="/og-image.jpg"
          alt="Liinkea Hair"
          width={280}
          height={160}
          className="object-contain"
          priority
        />
      </div>

      {/* Shimmer line */}
      <div
        className="absolute bottom-[38%] left-1/2"
        style={{
          height: 1,
          width: 180,
          background: "linear-gradient(90deg, transparent, #c9a84c, transparent)",
          transform: "translateX(-50%)",
          animation: "shimmerLine 1.4s ease-out 0.6s both",
        }}
      />

      <style>{`
        @keyframes ringPulse {
          0%   { opacity: 0; transform: scale(0.6); }
          40%  { opacity: 1; }
          100% { opacity: 0; transform: scale(1.15); }
        }
        @keyframes logoReveal {
          0%   { opacity: 0; transform: scale(0.88) translateY(12px); filter: blur(6px); }
          100% { opacity: 1; transform: scale(1) translateY(0);       filter: blur(0); }
        }
        @keyframes shimmerLine {
          0%   { opacity: 0; width: 0px; }
          100% { opacity: 1; width: 180px; }
        }
      `}</style>
    </div>
  )
}
