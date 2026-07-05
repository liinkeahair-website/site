"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

interface Props {
  openDate: Date
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(target: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - Date.now())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

function pad(n: number) {
  return String(n).padStart(2, "0")
}

export default function BookingComingSoon({ openDate }: Props) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft(openDate))

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft(openDate)), 1000)
    return () => clearInterval(id)
  }, [openDate])

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ]

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-6 pt-20 pb-12">
      <div className="max-w-xl w-full text-center">

        {/* Eyebrow */}
        <p className="text-[var(--gold)] font-sans uppercase tracking-[0.25em] text-xs mb-6">
          LiinkeaHair &mdash; Montreal
        </p>

        {/* Heading */}
        <h1 className="font-serif text-4xl md:text-5xl text-foreground text-balance leading-tight mb-4">
          Bookings open<br />
          <span className="text-[var(--gold)]">July 10, 2026</span>
        </h1>

        {/* Subheading */}
        <p className="text-muted-foreground font-sans text-sm leading-relaxed mb-12 text-pretty">
          We&apos;re getting ready to take appointments. Come back on July&nbsp;10 to book your session — braids, locs, twists, extensions and more.
        </p>

        {/* Countdown */}
        <div className="grid grid-cols-4 gap-3 mb-12">
          {units.map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1 bg-card border border-border rounded-lg py-4 px-2"
            >
              <span className="font-serif text-3xl md:text-4xl text-foreground tabular-nums">
                {label === "Days" ? value : pad(value)}
              </span>
              <span className="text-muted-foreground font-sans text-[10px] uppercase tracking-widest">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-10">
          <div className="flex-1 h-px bg-border" />
          <span className="text-[var(--gold)] text-xs">&#10022;</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* CTA */}
        <p className="text-muted-foreground font-sans text-sm mb-6">
          In the meantime, explore our services or get in touch.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/services"
            className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[var(--gold)] text-[var(--charcoal)] font-sans text-sm font-medium hover:opacity-90 transition-opacity"
          >
            View Services
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-6 py-3 rounded-md border border-border text-foreground font-sans text-sm font-medium hover:bg-muted transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  )
}
