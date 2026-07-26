"use client"

import Link from "next/link"
import { Instagram, Facebook, Mail, Phone, MapPin, Clock } from "lucide-react"
import { useLanguage } from "@/lib/i18n"

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-foreground text-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-serif font-semibold tracking-wide">
                Liinkea <span className="text-gold">Hair</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-background/70 leading-relaxed">
              {t("hero.subtitle")}
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-background/10 hover:bg-gold hover:text-foreground transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-background/10 hover:bg-gold hover:text-foreground transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">Navigation</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/services" className="text-sm text-background/70 hover:text-gold transition-colors">
                  {t("nav.services")}
                </Link>
              </li>
              <li>
                <Link href="/booking" className="text-sm text-background/70 hover:text-gold transition-colors">
                  {t("nav.booking")}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-sm text-background/70 hover:text-gold transition-colors">
                  {t("nav.gallery")}
                </Link>
              </li>
              <li>
                <Link href="/vip" className="text-sm text-background/70 hover:text-gold transition-colors">
                  {t("nav.vip")}
                </Link>
              </li>
              <li>
                <Link href="/academy" className="text-sm text-background/70 hover:text-gold transition-colors">
                  {t("nav.academy")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">{t("footer.hours")}</h4>
            <ul className="space-y-3 text-sm text-background/70">
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-background">Lun - Ven</p>
                  <p>9h00 - 19h00</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0 opacity-0" />
                <div>
                  <p className="font-medium text-background">Samedi</p>
                  <p>9h00 - 17h00</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0 opacity-0" />
                <div>
                  <p className="font-medium text-background">Dimanche</p>
                  <p>Sur rendez-vous</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">Contact</h4>
            <ul className="space-y-3 text-sm text-background/70">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <a
                  href="https://maps.google.com/?q=5142+Rue+Jarry+E,+Montréal,+QC+H1R+1Y4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors"
                >
                  5142 Rue Jarry E, Montréal, QC H1R 1Y4
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href="tel:+15149091658" className="hover:text-gold transition-colors">
                  (514) 909-1658
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:liinkea_hair@hotmail.com" className="hover:text-gold transition-colors">
                  liinkea_hair@hotmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-background/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-background/50">
              © {new Date().getFullYear()} Liinkea Hair. {t("footer.rights")}.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="text-xs text-background/50 hover:text-background/70 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-xs text-background/50 hover:text-background/70 transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
