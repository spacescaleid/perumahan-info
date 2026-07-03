"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  LayoutDashboard,
  Home,
  PlusCircle,
  Sparkles,
  UserCircle,
  Heart,
  Receipt,
  Shield,
  ListChecks,
  Users,
  FileClock,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface MenuItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  // exact: hanya aktif kalau path SAMA PERSIS
  // startsWithBut: aktif kalau startsWith TAPI bukan salah satu excludes
  matchMode?: "exact" | "startsWith"
  excludes?: string[]
}

const menuItems: MenuItem[] = [
  {
    href: "/dashboard",
    label: "Ringkasan",
    icon: LayoutDashboard,
    matchMode: "exact",
  },
  {
    href: "/dashboard/listing",
    label: "Listing Saya",
    icon: Home,
    matchMode: "startsWith",
    // "Listing Saya" tidak aktif kalau path adalah /dashboard/listing/baru
    excludes: ["/dashboard/listing/baru"],
  },
  {
    href: "/dashboard/listing/baru",
    label: "Pasang Iklan Baru",
    icon: PlusCircle,
    matchMode: "exact",
  },
  {
    href: "/dashboard/tersimpan",
    label: "Tersimpan",
    icon: Heart,
    matchMode: "startsWith",
  },
  {
    href: "/dashboard/transaksi",
    label: "Transaksi",
    icon: Receipt,
    matchMode: "startsWith",
  },
  {
    href: "/dashboard/paket",
    label: "Paket Premium",
    icon: Sparkles,
    matchMode: "startsWith",
  },
  {
    href: "/dashboard/profil",
    label: "Profil Saya",
    icon: UserCircle,
    matchMode: "startsWith",
  },
]

const adminMenuItems: MenuItem[] = [
  {
    href: "/admin/transaksi",
    label: "Kelola Transaksi",
    icon: Receipt,
    matchMode: "startsWith",
  },
  {
    href: "/admin/listings",
    label: "Semua Listing",
    icon: ListChecks,
    matchMode: "startsWith",
  },
  {
    href: "/admin/users",
    label: "Kelola User",
    icon: Users,
    matchMode: "startsWith",
  },
  {
    href: "/admin/logs",
    label: "Log Aktivitas",
    icon: FileClock,
    matchMode: "startsWith",
  },
]

function isMenuActive(item: MenuItem, pathname: string): boolean {
  if (item.matchMode === "exact") {
    return pathname === item.href
  }

  // Default: startsWith
  const matches = pathname === item.href || pathname.startsWith(item.href + "/")

  // Cek excludes: kalau pathname termasuk excludes, menu ini TIDAK aktif
  if (matches && item.excludes) {
    const isExcluded = item.excludes.some(
      (ex) => pathname === ex || pathname.startsWith(ex + "/")
    )
    if (isExcluded) return false
  }

  return matches
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === "ADMIN"

  return (
    <aside className="lg:sticky lg:top-24 space-y-3">
      {/* Menu User */}
      <nav className="bg-white rounded-lg border border-warm-border p-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-3 py-2">
          Menu
        </div>
        <ul className="space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = isMenuActive(item, pathname)

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-forest-light text-forest"
                      : "text-gray-700 hover:bg-warm-sand"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Menu Admin */}
      {isAdmin && (
        <nav className="bg-red-50 rounded-lg border-2 border-red-200 p-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-red-600 px-3 py-2 flex items-center gap-1">
            <Shield className="w-3 h-3" />
            Admin
          </div>
          <ul className="space-y-0.5">
            {adminMenuItems.map((item) => {
              const Icon = item.icon
              const isActive = isMenuActive(item, pathname)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-red-200 text-red-800"
                        : "text-red-700 hover:bg-red-100"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </aside>
  )
}