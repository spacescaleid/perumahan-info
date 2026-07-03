"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  variant?: "hero" | "compact"
  defaultValue?: string
  className?: string
}

export function SearchBar({
  variant = "hero",
  defaultValue = "",
  className,
}: SearchBarProps) {
  const router = useRouter()
  const [query, setQuery] = useState(defaultValue)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      router.push(`/cari?lokasi=${encodeURIComponent(trimmed)}`)
    } else {
      router.push("/cari")
    }
  }

  if (variant === "compact") {
    return (
      <form
        onSubmit={handleSubmit}
        className={cn("flex items-center w-full", className)}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari lokasi atau nama perumahan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-l-md border border-warm-border bg-white text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-forest hover:bg-forest-dark text-white text-sm font-semibold rounded-r-md transition-colors"
        >
          Cari
        </button>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={cn("w-full", className)}>
      <div className="flex items-stretch bg-white rounded-lg shadow-xl overflow-hidden">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nama kota atau perumahan..."
            className="w-full pl-12 pr-4 py-4 text-base bg-transparent focus:outline-none text-gray-900 placeholder:text-gray-400"
          />
        </div>
        <button
          type="submit"
          className="px-6 md:px-8 bg-forest hover:bg-forest-dark text-white font-semibold transition-colors flex items-center gap-2"
        >
          <Search className="w-4 h-4 md:hidden" />
          <span className="hidden md:inline">Cari Rumah</span>
          <span className="md:hidden">Cari</span>
        </button>
      </div>
    </form>
  )
}