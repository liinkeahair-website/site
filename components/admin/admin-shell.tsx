"use client"
import { PasswordLink } from '@/components/auth/password-link'

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import {authClient} from '@/lib/auth-client'
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import type { AdminRole } from "@/lib/auth/admin"
import {
  LayoutDashboard,
  Calendar,
  Users,
  GraduationCap,
  BookOpen,
  LogOut,
  Menu,
  Scissors,
} from "lucide-react"
import { NotificationBell, NotificationProvider } from "@/components/admin/notification-bell"

type NavItem = {
  href: string
  icon: React.ElementType
  labelKey: string
  superAdminOnly?: boolean
}

const navItems: NavItem[] = [
  { href: "/admin", icon: LayoutDashboard, labelKey: "admin.title" },
  { href: "/admin/calendar", icon: Calendar, labelKey: "admin.calendar" },
  { href: "/admin/clients", icon: Users, labelKey: "admin.clients" },
  { href: "/admin/courses", icon: BookOpen, labelKey: "admin.courses", superAdminOnly: true },
  { href: "/admin/registrations", icon: GraduationCap, labelKey: "academy.title", superAdminOnly: true },
]

interface AdminShellProps {
  children: React.ReactNode
  isSuperAdmin: boolean
  isStaff: boolean
  role: AdminRole
}

export function AdminShell({ children, isSuperAdmin, isStaff }: AdminShellProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  const visibleNavItems = navItems.filter(
    (item) => !item.superAdminOnly || isSuperAdmin,
  )

  return (
    <NotificationProvider>
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-charcoal text-ivory transform transition-transform duration-200
        lg:translate-x-0 lg:static
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-4 border-b border-ivory/10">
            <Link href="/admin" className="flex items-center gap-2">
              <Scissors className="w-6 h-6 text-gold" />
              <span className="text-xl font-serif font-bold">Liinkea Admin</span>
            </Link>
            {isStaff && (
              <p className="text-xs text-ivory/50 mt-1 ml-8">
                {"Vue styliste"}
              </p>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${
                      isActive
                        ? "bg-gold text-charcoal"
                        : "text-ivory/70 hover:bg-ivory/10 hover:text-ivory"
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{t(item.labelKey)}</span>
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-ivory/10 space-y-1">
            <NotificationBell variant="sidebar" />
            <PasswordLink />
            <Button
              variant="ghost"
              className="w-full justify-start text-ivory/70 hover:text-ivory hover:bg-ivory/10"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              {t("auth.logout")}
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="lg:hidden bg-charcoal text-ivory p-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-ivory hover:bg-ivory/10"
          >
            <Menu className="w-6 h-6" />
          </Button>
          <span className="font-serif font-bold">Liinkea Admin</span>
          <NotificationBell variant="mobile" />
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
    </NotificationProvider>
  )
}
