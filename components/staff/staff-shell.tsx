"use client"
import { PasswordLink } from '@/components/auth/password-link'

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import {authClient} from '@/lib/auth-client'
import { Button } from "@/components/ui/button"
import {
  CalendarDays,
  Users,
  Clock,
  CalendarCheck,
  LogOut,
  Scissors,
  ExternalLink,
} from "lucide-react"
import type { Staff } from "@/lib/types/database"

interface StaffShellProps {
  children: React.ReactNode
  isSuperAdmin: boolean
  staffRecord: Staff | null
  allStaff: Staff[]
  /** The ?staff= param currently active (super admin switcher) */
  activeStaffId: string | null
}

const NAV_ITEMS = [
  { href: "/staff",              label: "Today",        icon: CalendarCheck },
  { href: "/staff/calendar",     label: "Calendar",     icon: CalendarDays  },
  { href: "/staff/clients",      label: "Clients",      icon: Users         },
  { href: "/staff/availability", label: "Availability", icon: Clock         },
  { href: "/staff/hours",        label: "Hours",        icon: CalendarDays  },
]

export function StaffShell({
  children,
  isSuperAdmin,
  staffRecord,
  allStaff,
  activeStaffId,
}: StaffShellProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  const staffColor = staffRecord?.color ?? "#C9A84C"
  const staffName = staffRecord?.display_name ?? staffRecord?.name ?? "Staff"

  /** Build href preserving ?staff= param for super admin */
  function navHref(base: string) {
    if (isSuperAdmin && activeStaffId) {
      return `${base}?staff=${activeStaffId}`
    }
    return base
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top header ─────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-charcoal text-ivory safe-area-top">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo + staff name */}
          <div className="flex items-center gap-2 min-w-0">
            <Scissors className="w-5 h-5 text-gold flex-shrink-0" />
            <span className="font-serif font-bold text-lg leading-none truncate">
              Liinkea
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Staff identity dot */}
            {staffRecord && (
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: staffColor }}
                />
                <span className="text-sm text-ivory/80 font-medium truncate max-w-[120px]">
                  {staffName}
                </span>
              </div>
            )}

            {/* Super admin: link back to /admin */}
            {isSuperAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-xs text-gold/80 hover:text-gold ml-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}

            <PasswordLink compact />
            {/* Logout */}
            <Button
              variant="ghost"
              size="icon"
              className="text-ivory/60 hover:text-ivory hover:bg-ivory/10 h-8 w-8"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              <span className="sr-only">Log out</span>
            </Button>
          </div>
        </div>

        {/* Super admin staff switcher */}
        {isSuperAdmin && allStaff.length > 0 && (
          <div className="px-4 pb-2 overflow-x-auto scrollbar-none">
            <div className="flex gap-2 w-max">
              {/* "All" pill */}
              <Link
                href={pathname}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  !activeStaffId
                    ? "bg-gold text-charcoal"
                    : "bg-ivory/10 text-ivory/70 hover:bg-ivory/20"
                }`}
              >
                All staff
              </Link>
              {allStaff.map((s) => (
                <Link
                  key={s.id}
                  href={`${pathname}?staff=${s.id}`}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    activeStaffId === s.id
                      ? "bg-gold text-charcoal"
                      : "bg-ivory/10 text-ivory/70 hover:bg-ivory/20"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.display_name ?? s.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ── Page content ────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>

      {/* ── Bottom nav ──────────────────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-charcoal text-ivory border-t border-ivory/10 safe-area-bottom">
        <div className="flex items-stretch h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const href = navHref(item.href)
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={href}
                className={`flex flex-col items-center justify-center flex-1 gap-0.5 text-[10px] font-medium transition-colors ${
                  isActive
                    ? "text-gold"
                    : "text-ivory/50 hover:text-ivory/80"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
