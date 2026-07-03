"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Circle,
  EyeOff,
  ChevronDown,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface StatusListingButtonProps {
  listingId: string
  currentStatus: string
  variant?: "compact" | "full"
}

const statusOptions = [
  {
    value: "AKTIF",
    label: "Aktif",
    icon: Circle,
    description: "Listing tampil di homepage & pencarian",
    className: "bg-forest-light text-forest",
    iconClass: "text-forest",
  },
  {
    value: "TERJUAL",
    label: "Terjual",
    icon: CheckCircle2,
    description: "Listing selesai, sudah laku",
    className: "bg-blue-100 text-blue-700",
    iconClass: "text-blue-600",
  },
  {
    value: "NONAKTIF",
    label: "Non-aktif",
    icon: EyeOff,
    description: "Sembunyikan listing sementara",
    className: "bg-gray-100 text-gray-700",
    iconClass: "text-gray-500",
  },
]

export function StatusListingButton({
  listingId,
  currentStatus,
  variant = "compact",
}: StatusListingButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  const current = statusOptions.find((s) => s.value === currentStatus) || statusOptions[0]

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  const handleChangeStatus = async (newStatus: string) => {
    if (newStatus === currentStatus) {
      setOpen(false)
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/listings/${listingId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal update status")
        setLoading(false)
        return
      }

      setOpen(false)
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setLoading(false)
    }
  }

  const CurrentIcon = current.icon

  return (
    <div className="relative" ref={dropdownRef}>
      {variant === "compact" ? (
        <button
          onClick={() => setOpen(!open)}
          disabled={loading}
          className={cn(
            "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-colors",
            current.className,
            "hover:brightness-95"
          )}
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <CurrentIcon className="w-3 h-3" />
          )}
          <span>{current.label}</span>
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
          disabled={loading}
          className={cn(
            "flex items-center gap-2 w-full px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
            current.className,
            "hover:brightness-95 border-transparent"
          )}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CurrentIcon className="w-4 h-4" />
          )}
          <span className="flex-1 text-left">Status: {current.label}</span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
      )}

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-lg shadow-lg border border-warm-border z-20 overflow-hidden animate-fade-in">
          <div className="p-1">
            {statusOptions.map((opt) => {
              const Icon = opt.icon
              const isActive = opt.value === currentStatus

              return (
                <button
                  key={opt.value}
                  onClick={() => handleChangeStatus(opt.value)}
                  disabled={loading}
                  className={cn(
                    "flex items-start gap-2.5 w-full p-2.5 rounded-md text-left transition-colors",
                    isActive ? "bg-warm-sand" : "hover:bg-warm-sand/60"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 mt-0.5 shrink-0",
                      opt.iconClass
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                      {opt.label}
                      {isActive && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-forest text-white uppercase tracking-wider">
                          Aktif
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {opt.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
          {error && (
            <div className="border-t border-warm-border px-3 py-2 bg-red-50 text-xs text-red-600">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  )
}