"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  currentPage: number
  totalPages: number
  baseUrl: string
  className?: string
}

export function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const getPageUrl = (page: number) => {
    const separator = baseUrl.includes("?") ? "&" : "?"
    return `${baseUrl}${separator}page=${page}`
  }

  const getPagesToShow = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, "...", totalPages]
    }

    if (currentPage >= totalPages - 2) {
      return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    }

    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages]
  }

  const pages = getPagesToShow()

  return (
    <nav
      aria-label="Navigasi halaman"
      className={cn("flex items-center justify-center gap-1.5", className)}
    >
      {currentPage > 1 ? (
        <Link
          href={getPageUrl(currentPage - 1)}
          aria-label="Halaman sebelumnya"
          className="flex items-center justify-center w-9 h-9 rounded-md border border-warm-border hover:bg-warm-sand transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-9 h-9 rounded-md border border-warm-border text-gray-300 cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </span>
      )}

      {pages.map((page, idx) => {
        if (page === "...") {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="flex items-center justify-center w-9 h-9 text-gray-400"
            >
              …
            </span>
          )
        }

        const isActive = page === currentPage

        return (
          <Link
            key={page}
            href={getPageUrl(page)}
            aria-label={`Halaman ${page}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center justify-center w-9 h-9 rounded-md text-sm font-medium transition-colors",
              isActive
                ? "bg-forest text-white"
                : "border border-warm-border hover:bg-warm-sand text-gray-700"
            )}
          >
            {page}
          </Link>
        )
      })}

      {currentPage < totalPages ? (
        <Link
          href={getPageUrl(currentPage + 1)}
          aria-label="Halaman selanjutnya"
          className="flex items-center justify-center w-9 h-9 rounded-md border border-warm-border hover:bg-warm-sand transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-9 h-9 rounded-md border border-warm-border text-gray-300 cursor-not-allowed">
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  )
}