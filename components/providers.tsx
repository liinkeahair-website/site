"use client"

import { LanguageProvider } from "@/lib/i18n"
import { SplashScreen } from "@/components/splash-screen"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <SplashScreen />
      {children}
    </LanguageProvider>
  )
}
