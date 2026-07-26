"use client"

import Link from "next/link"
import { useLanguage } from "@/lib/i18n"
import { Card, CardContent } from "@/components/ui/card"
import { Scissors, ShieldCheck, User, ChevronRight } from "lucide-react"

export function PortalChooser() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Scissors className="h-8 w-8 text-gold" />
            <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-charcoal text-balance">{t("portal.title")}</h1>
          <p className="mt-2 text-muted-foreground text-pretty">{t("portal.subtitle")}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/admin" className="group focus:outline-none" aria-label={t("portal.admin")}>
            <Card className="h-full transition-colors group-hover:border-gold group-focus-visible:border-gold">
              <CardContent className="flex h-full flex-col items-start gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-ivory">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-xl font-semibold text-charcoal">{t("portal.admin")}</h2>
                  <p className="mt-1 text-sm text-muted-foreground text-pretty">{t("portal.adminDesc")}</p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-sm font-medium text-gold">
                  {t("portal.admin")}
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff" className="group focus:outline-none" aria-label={t("portal.staff")}>
            <Card className="h-full transition-colors group-hover:border-gold group-focus-visible:border-gold">
              <CardContent className="flex h-full flex-col items-start gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold text-charcoal">
                  <User className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-xl font-semibold text-charcoal">{t("portal.staff")}</h2>
                  <p className="mt-1 text-sm text-muted-foreground text-pretty">{t("portal.staffDesc")}</p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-sm font-medium text-gold">
                  {t("portal.staff")}
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  )
}
