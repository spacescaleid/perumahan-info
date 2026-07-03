"use client"

import Link from "next/link"
import { X } from "lucide-react"

interface FilterChipProps {
  label: string
  removeHref: string
}

export function FilterChip({ label, removeHref }: FilterChipProps) {
  return (
    <Link
      href={removeHref}
      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-forest-light hover:bg-forest hover:text-white text-forest text-xs font-medium transition-colors group"
    >
      <span>{label}</span>
      <X className="w-3 h-3 opacity-70 group-hover:opacity-100" />
    </Link>
  )
}