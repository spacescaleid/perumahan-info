import Link from "next/link"
import { Check, Star, Sparkles, Home } from "lucide-react"
import { cn } from "@/lib/utils"
import type { PaketIklan } from "@/types"

interface PaketCardProps {
  paket: PaketIklan
}

const iconMap = {
  PREMIUM: Star,
  MENENGAH: Sparkles,
  GRATIS: Home,
}

export function PaketCard({ paket }: PaketCardProps) {
  const Icon = iconMap[paket.id]

  return (
    <div
      className={cn(
        "relative rounded-xl border-2 p-6 transition-all",
        paket.id === "PREMIUM" &&
          "border-premium-border bg-premium-bg/40",
        paket.id === "MENENGAH" &&
          "border-menengah-border bg-menengah-bg/40",
        paket.id === "GRATIS" && "border-warm-border bg-white",
        paket.highlighted && "ring-2 ring-forest ring-offset-4"
      )}
    >
      {paket.highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-forest text-white text-xs font-bold uppercase tracking-wider shadow-md">
            <Sparkles className="w-3 h-3" />
            Paling Populer
          </span>
        </div>
      )}

      <div
        className={cn(
          "w-12 h-12 rounded-lg flex items-center justify-center mb-4",
          paket.id === "PREMIUM" && "bg-premium-border/20",
          paket.id === "MENENGAH" && "bg-menengah-border/20",
          paket.id === "GRATIS" && "bg-forest-light"
        )}
      >
        <Icon
          className={cn(
            "w-6 h-6",
            paket.id === "PREMIUM" && "text-premium-border",
            paket.id === "MENENGAH" && "text-menengah-border",
            paket.id === "GRATIS" && "text-forest"
          )}
        />
      </div>

      <div className="mb-4">
        <h3 className="text-2xl font-bold text-gray-900 mb-1">
          {paket.nama}
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          {paket.deskripsi}
        </p>
      </div>

      <div className="mb-5 pb-5 border-b border-warm-border">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-gray-900">
            {paket.hargaLabel}
          </span>
          {paket.harga > 0 && (
            <span className="text-sm text-gray-500">/ iklan</span>
          )}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Iklan tayang selama {paket.durasiHari} hari
        </div>
      </div>

      <ul className="space-y-2.5 mb-6">
        {paket.fitur.map((fitur, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <div
              className={cn(
                "w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                paket.id === "PREMIUM" && "bg-premium-border",
                paket.id === "MENENGAH" && "bg-menengah-border",
                paket.id === "GRATIS" && "bg-forest"
              )}
            >
              <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
            </div>
            <span className="text-sm text-gray-700">{fitur}</span>
          </li>
        ))}
      </ul>

      <Link
        href={
          paket.id === "GRATIS"
            ? "/dashboard/listing/baru"
            : "/dashboard/listing"
        }
        className={cn(
          "flex items-center justify-center w-full py-2.5 rounded-lg font-semibold text-sm transition-colors",
          paket.id === "GRATIS"
            ? "bg-forest hover:bg-forest-dark text-white"
            : paket.id === "PREMIUM"
            ? "bg-premium-border hover:brightness-95 text-white"
            : "bg-menengah-border hover:brightness-95 text-white"
        )}
      >
        {paket.id === "GRATIS"
          ? "Mulai Pasang Iklan"
          : "Pilih Listing untuk Upgrade"}
      </Link>
    </div>
  )
}