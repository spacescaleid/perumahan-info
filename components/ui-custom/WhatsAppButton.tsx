"use client"

import { cn } from "@/lib/utils"
import { formatRupiah } from "@/lib/formatRupiah"
import { generateWALink } from "@/lib/whatsapp"
import { MessageCircle } from "lucide-react"

interface WhatsAppButtonProps {
  nomor: string
  judulListing: string
  kota: string
  provinsi: string
  harga: number
  slug?: string
  variant?: "default" | "compact" | "fixed"
  className?: string
}

export function WhatsAppButton({
  nomor,
  judulListing,
  kota,
  provinsi,
  harga,
  slug,
  variant = "default",
  className,
}: WhatsAppButtonProps) {
  const link = generateWALink({
    nomor,
    judulListing,
    kota,
    provinsi,
    harga: formatRupiah(harga),
    slug,
  })

  if (variant === "compact") {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi penjual via WhatsApp"
        className={cn(
          "inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md",
          "bg-wa hover:brightness-95 text-white font-semibold text-sm",
          "transition-all duration-200 focus-forest",
          className
        )}
      >
        <MessageCircle className="w-4 h-4" fill="currentColor" />
        <span>WhatsApp</span>
      </a>
    )
  }

  if (variant === "fixed") {
    return (
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-40 p-3",
          "bg-white/95 backdrop-blur-sm border-t border-warm-border",
          "md:hidden",
          className
        )}
        style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom))` }}
      >
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Hubungi penjual via WhatsApp"
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-lg bg-wa hover:brightness-95 text-white font-semibold transition-all shadow-lg"
        >
          <MessageCircle className="w-5 h-5" fill="currentColor" />
          <span>Hubungi via WhatsApp</span>
        </a>
      </div>
    )
  }

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi penjual via WhatsApp"
      className={cn(
        "inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg w-full",
        "bg-wa hover:brightness-95 text-white font-semibold text-base",
        "transition-all duration-200 focus-forest",
        className
      )}
    >
      <MessageCircle className="w-5 h-5" fill="currentColor" />
      <span>Hubungi Penjual via WhatsApp</span>
    </a>
  )
}