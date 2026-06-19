"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Menu, X, User, LogOut, LayoutDashboard, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"


export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const { language, setLanguage, t } = useLanguage()
  const supabase = createClient()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (!supabase) return

    // Check current session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        checkAdminStatus(user.id)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        checkAdminStatus(session.user.id)
      } else {
        setIsAdmin(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function checkAdminStatus(userId: string) {
    if (!supabase) return
    const { data } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', userId)
      .single()
    setIsAdmin(data?.is_admin ?? false)
  }

  async function handleSignOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const navItems = [
    { href: "/services", label: t("nav.services") },
    { href: "/gallery", label: t("nav.gallery") },
    { href: "/academy", label: t("nav.academy") },
    { href: "/contact", label: t("nav.contact") },
  ]

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled 
        ? "bg-background/98 backdrop-blur-md border-b border-border/50 py-3" 
        : "bg-transparent py-6"
    }`}>
      <nav className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="relative z-10">
            <span className={`font-serif text-xl sm:text-2xl tracking-wide transition-colors ${
              scrolled ? "text-foreground" : "text-background"
            }`}>
              <span className="font-light">Liinkea</span>{" "}
              <span className="italic">Hair</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-12">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm tracking-widest uppercase font-medium transition-colors ${
                  scrolled 
                    ? "text-foreground/70 hover:text-foreground" 
                    : "text-foreground/80 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Language Toggle - Elegant Pill */}
            <button
              onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
              className={`relative flex items-center h-8 rounded-full border transition-all duration-300 ${
                scrolled 
                  ? "border-border bg-muted/50" 
                  : "border-foreground/20 bg-foreground/5"
              }`}
            >
              <span className={`px-3 py-1 text-xs font-medium uppercase tracking-wider transition-all duration-300 ${
                language === "fr" 
                  ? "text-foreground" 
                  : "text-foreground/40"
              }`}>
                FR
              </span>
              <span className={`px-3 py-1 text-xs font-medium uppercase tracking-wider transition-all duration-300 ${
                language === "en" 
                  ? "text-foreground" 
                  : "text-foreground/40"
              }`}>
                EN
              </span>
              <span 
                className={`absolute top-0.5 h-7 w-[calc(50%-2px)] rounded-full bg-gold/20 transition-all duration-300 ${
                  language === "fr" ? "left-0.5" : "left-[calc(50%+1px)]"
                }`}
              />
            </button>

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className={`rounded-full ${
                      scrolled 
                        ? "text-foreground/70 hover:text-foreground" 
                        : "text-foreground/80 hover:text-foreground"
                    }`}
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 mt-2">
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/dashboard" className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      {language === "fr" ? "Tableau de bord" : "Dashboard"}
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link href="/admin" className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        {language === "fr" ? "Administration" : "Admin"}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer text-destructive focus:text-destructive"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    {language === "fr" ? "Déconnexion" : "Sign Out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                asChild 
                variant="ghost"
                className={`hidden sm:flex text-xs tracking-widest uppercase font-medium ${
                  scrolled 
                    ? "text-foreground/70 hover:text-foreground" 
                    : "text-foreground/80 hover:text-foreground"
                }`}
              >
                <Link href="/auth/login">
                  {language === "fr" ? "Connexion" : "Login"}
                </Link>
              </Button>
            )}
            <Button 
              asChild 
              className={`hidden sm:flex rounded-none px-6 h-10 text-xs tracking-widest uppercase font-medium transition-all duration-300 ${
                scrolled
                  ? "bg-foreground text-background hover:bg-foreground/90"
                  : "bg-foreground text-background hover:bg-foreground/90"
              }`}
            >
              <Link href="/booking">{t("nav.booking")}</Link>
            </Button>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden relative z-10"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation - Full Screen Overlay */}
        <div className={`lg:hidden fixed inset-0 bg-background z-40 transition-all duration-500 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}>
          {/* Close button inside the overlay */}
          <button
            className="absolute top-5 right-6 p-2 text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-8">
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-2xl tracking-widest uppercase font-serif font-light transition-all duration-500 ${
                  isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <Link
                href="/auth/login"
                className={`text-xl tracking-widest uppercase font-light text-[#c9a84c] hover:text-white transition-all duration-500 ${
                  isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "400ms" }}
                onClick={() => setIsOpen(false)}
              >
                {language === "fr" ? "Se connecter" : "Login"}
              </Link>
            )}
            {user && (
              <Link
                href="/dashboard"
                className={`text-xl tracking-widest uppercase font-light text-[#c9a84c] hover:text-white transition-all duration-500 ${
                  isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "400ms" }}
                onClick={() => setIsOpen(false)}
              >
                {language === "fr" ? "Mon tableau de bord" : "My Dashboard"}
              </Link>
            )}
            <div className={`pt-4 transition-all duration-500 ${
              isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`} style={{ transitionDelay: "500ms" }}>
              <Button 
                asChild 
                className="rounded-none px-10 h-12 text-sm tracking-widest uppercase bg-foreground text-background"
              >
                <Link href="/booking" onClick={() => setIsOpen(false)}>
                  {t("nav.booking")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
