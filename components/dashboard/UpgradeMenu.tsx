"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Sparkles, Star, ChevronDown, ArrowRight } from "lucide-react"
import { DAFTAR_PAKET } from "@/config/paket"
import { cn } from "@/lib/utils"

interface UpgradeMenuProps {
  listingId: string
  currentTipe: string
  variant?: "icon" | "button" | "full"
}

export function UpgradeMenu({
  listingId,
  currentTipe,
  variant = "icon",
}: UpgradeMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  // Filter paket yang bisa jadi target upgrade
  const paketBerbayar = DAFTAR_PAKET.filter((p) => p.id !== "GRATIS")

  const targetPakets = paketBerbayar.filter((paket) => {
    if (currentTipe === "GRATIS") return true // bisa upgrade ke keduanya
    if (currentTipe === "MENENGAH") return paket.id === "PREMIUM" // hanya ke PREMIUM
    return false // PREMIUM sudah top tier
  })

  // Kalau sudah PREMIUM, jangan render apapun
  if (targetPakets.length === 0) return null

  // Kalau cuma 1 pilihan (misal dari MENENGAH ke PREMIUM), langsung link
  if (targetPakets.length === 1) {
    const paket = targetPakets[0]
    const Icon = paket.id === "PREMIUM" ? Star : Sparkles

    if (variant === "icon") {
      return (
        <Link
          href={`/dashboard/checkout/${listingId}/${paket.id}`}
          title={`Upgrade ke ${paket.nama}`}
          className={cn(
            "p-1.5 rounded-md transition-colors",
            paket.id === "PREMIUM"
              ? "hover:bg-premium-bg text-premium-border"
              : "hover:bg-menengah-bg text-menengah-border"
          )}
        >
          <Icon className="w-4 h-4" />
        </Link>
      )
    }

    if (variant === "full") {
      return (
        <Link
          href={`/dashboard/checkout/${listingId}/${paket.id}`}
          className={cn(
            "flex items-center justify-center gap-1 w-full py-2 rounded-md text-white text-xs font-semibold",
            paket.id === "PREMIUM"
              ? "bg-premium-border hover:brightness-95"
              : "bg-gradient-to-r from-menengah-border to-premium-border hover:brightness-95"
          )}
        >
          <Icon className="w-3.5 h-3.5" />
          Upgrade ke {paket.nama}
        </Link>
      )
    }

    return (
      <Link
        href={`/dashboard/checkout/${listingId}/${paket.id}`}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white text-xs font-semibold transition-all",
          paket.id === "PREMIUM"
            ? "bg-premium-border hover:brightness-95"
            : "bg-menengah-border hover:brightness-95"
        )}
      >
        <Icon className="w-3.5 h-3.5" />
        Upgrade ke {paket.nama}
      </Link>
    )
  }

  // Ada 2 pilihan (dari GRATIS): tampilkan dropdown
  return (
    <div className="relative" ref={ref}>
      {variant === "icon" ? (
        <button
          onClick={() => setOpen(!open)}
          title="Upgrade paket"
          className="p-1.5 rounded-md hover:bg-warm-sand text-menengah-border transition-colors"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      ) : variant === "full" ? (
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center justify-center gap-1 w-full py-2 rounded-md bg-gradient-to-r from-menengah-border to-premium-border text-white text-xs font-semibold"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Upgrade Paket
          <ChevronDown
            className={cn(
              "w-3 h-3 transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
      ) : (
        <button
          onClick={() => setOpen(!open)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-menengah-border to-premium-border text-white text-xs font-semibold hover:brightness-95"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Upgrade
          <ChevronDown
            className={cn(
              "w-3 h-3 transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
      )}

      {open && (
        <div
          className={cn(
            "absolute z-20 mt-1.5 w-64 bg-white rounded-lg shadow-lg border border-warm-border overflow-hidden animate-fade-in",
            variant === "full" ? "left-0 right-0" : "right-0"
          )}
        >
          <div className="px-3 py-2 border-b border-warm-border">
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Pilih Paket Upgrade
            </div>
          </div>

          {targetPakets.map((paket) => {
            const Icon = paket.id === "PREMIUM" ? Star : Sparkles

            return (
              <Link
                key={paket.id}
                href={`/dashboard/checkout/${listingId}/${paket.id}`}
                onClick={() => setOpen(false)}
                className="flex items-start gap-3 p-3 hover:bg-warm-sand transition-colors border-b border-warm-border last:border-b-0"
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                    paket.id === "PREMIUM"
                      ? "bg-premium-border/20"
                      : "bg-menengah-border/20"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      paket.id === "PREMIUM"
                        ? "text-premium-border"
                        : "text-menengah-border"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-gray-900">
                      {paket.nama}
                    </span>
                    {paket.highlighted && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-forest text-white uppercase tracking-wider font-bold">
                        Populer
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "text-sm font-semibold",
                      paket.id === "PREMIUM"
                        ? "text-premium-text"
                        : "text-menengah-text"
                    )}
                  >
                    {paket.hargaLabel}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    {paket.maxFoto} foto · {paket.durasiHari} hari
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 shrink-0 self-center" />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}