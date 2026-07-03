"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  Home,
  Search,
  PlusCircle,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  UserCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/cari", label: "Cari Rumah", icon: Search },
  { href: "/pasang-iklan", label: "Pasang Iklan", icon: PlusCircle },
]

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-200",
          scrolled
            ? "bg-white/90 backdrop-blur-md border-b border-warm-border"
            : "bg-white border-b border-warm-border"
        )}
      >
        <div className="container-main">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 bg-forest rounded-lg flex items-center justify-center shadow-sm">
                <Home className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-lg text-gray-900">
                perumahan<span className="text-forest">.info</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "text-forest bg-forest-light"
                        : "text-gray-700 hover:text-forest hover:bg-warm-sand"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2">
              {session ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-warm-sand transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-forest-light flex items-center justify-center">
                      <User className="w-4 h-4 text-forest" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {session.user?.name?.split(" ")[0]}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-gray-400 transition-transform",
                        userMenuOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {userMenuOpen && (
  <>
    <div
      className="fixed inset-0 z-40"
      onClick={() => setUserMenuOpen(false)}
    />
    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-lg shadow-lg border border-warm-border z-50 overflow-hidden">
      <Link
        href="/dashboard"
        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-warm-sand transition-colors"
      >
        <LayoutDashboard className="w-4 h-4 text-gray-500" />
        Dashboard
      </Link>
      <Link
        href="/dashboard/listing/baru"
        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-warm-sand transition-colors"
      >
        <PlusCircle className="w-4 h-4 text-gray-500" />
        Pasang Iklan Baru
      </Link>
      <Link
        href="/dashboard/profil"
        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-warm-sand transition-colors"
      >
        <UserCircle className="w-4 h-4 text-gray-500" />
        Profil Saya
      </Link>
      <div className="border-t border-warm-border" />
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
      >
        <LogOut className="w-4 h-4" />
        Keluar
      </button>
    </div>
  </>
)}
                </div>
              ) : (
                <>
                  <Link
                    href="/auth/masuk"
                    className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/pasang-iklan"
                    className="px-4 py-2 rounded-md text-sm font-semibold bg-forest hover:bg-forest-dark text-white transition-colors"
                  >
                    Pasang Iklan Gratis
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-md hover:bg-warm-sand transition-colors"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu — Full Screen */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
          <div className="absolute inset-0 bg-white flex flex-col">
            {/* Header mobile menu */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-warm-border shrink-0">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="w-9 h-9 bg-forest rounded-lg flex items-center justify-center">
                  <Home className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
                </div>
                <span className="font-bold text-lg text-gray-900">
                  perumahan<span className="text-forest">.info</span>
                </span>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-md hover:bg-warm-sand transition-colors"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href
                  const Icon = link.icon
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                        isActive
                          ? "bg-forest-light text-forest"
                          : "text-gray-700 hover:bg-warm-sand"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{link.label}</span>
                    </Link>
                  )
                })}
              </div>

              {session && (
                <>
                  <div className="border-t border-warm-border my-4" />
                  <div className="flex flex-col gap-1">
                    <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Akun Saya
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-warm-sand transition-colors"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      <span className="font-medium">Dashboard</span>
                    </Link>
                  </div>
                </>
              )}
            </nav>

            {/* Bottom actions */}
            <div className="p-4 border-t border-warm-border shrink-0 space-y-2">
              {session ? (
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    signOut({ callbackUrl: "/" })
                  }}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border border-warm-border text-red-600 hover:bg-red-50 transition-colors font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              ) : (
                <>
                  <Link
                    href="/auth/masuk"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center w-full py-3 rounded-lg border border-warm-border text-gray-900 hover:bg-warm-sand transition-colors font-medium"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/pasang-iklan"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center w-full py-3 rounded-lg bg-forest hover:bg-forest-dark text-white transition-colors font-semibold"
                  >
                    Pasang Iklan Gratis
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}