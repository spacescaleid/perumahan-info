"use client"

import { useState, useEffect, MouseEvent } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Heart, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface BookmarkButtonProps {
  listingId: string
  variant?: "icon" | "full" | "floating"
  className?: string
}

export function BookmarkButton({
  listingId,
  variant = "icon",
  className,
}: BookmarkButtonProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [bookmarked, setBookmarked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [initialized, setInitialized] = useState(false)

  // Cek status bookmark saat mount
  useEffect(() => {
    if (!session?.user?.id) {
      setInitialized(true)
      return
    }

    const checkBookmark = async () => {
      try {
        const res = await fetch(`/api/bookmarks?listingId=${listingId}`)
        const data = await res.json()
        if (data.success) {
          setBookmarked(data.data.bookmarked)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setInitialized(true)
      }
    }

    checkBookmark()
  }, [session, listingId])

  const handleToggle = async (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    // Kalau belum login, redirect ke login
    if (!session?.user?.id) {
      router.push(`/auth/masuk?callbackUrl=/rumah/${listingId}`)
      return
    }

    setLoading(true)

    try {
      if (bookmarked) {
        const res = await fetch(`/api/bookmarks?listingId=${listingId}`, {
          method: "DELETE",
        })
        const data = await res.json()
        if (data.success) {
          setBookmarked(false)
        }
      } else {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingId }),
        })
        const data = await res.json()
        if (data.success) {
          setBookmarked(true)
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!initialized && variant !== "floating") {
    return null
  }

  // Variant: icon (di card listing)
  if (variant === "icon") {
    return (
      <button
        onClick={handleToggle}
        aria-label={bookmarked ? "Hapus dari tersimpan" : "Simpan listing"}
        className={cn(
          "w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm hover:bg-white shadow-md flex items-center justify-center transition-all",
          className
        )}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
        ) : (
          <Heart
            className={cn(
              "w-4 h-4 transition-colors",
              bookmarked
                ? "fill-red-500 text-red-500"
                : "text-gray-600 hover:text-red-500"
            )}
          />
        )}
      </button>
    )
  }

  // Variant: floating (di detail page)
  if (variant === "floating") {
    return (
      <button
        onClick={handleToggle}
        aria-label={bookmarked ? "Hapus dari tersimpan" : "Simpan listing"}
        className={cn(
          "w-10 h-10 rounded-full bg-white shadow-md border border-warm-border hover:shadow-lg flex items-center justify-center transition-all",
          bookmarked && "border-red-200 bg-red-50",
          className
        )}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
        ) : (
          <Heart
            className={cn(
              "w-4 h-4 transition-colors",
              bookmarked
                ? "fill-red-500 text-red-500"
                : "text-gray-600"
            )}
          />
        )}
      </button>
    )
  }

  // Variant: full (button dengan text)
  return (
    <button
      onClick={handleToggle}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 rounded-lg border font-medium text-sm transition-all",
        bookmarked
          ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
          : "border-warm-border bg-white hover:bg-warm-sand text-gray-700",
        className
      )}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Heart
          className={cn(
            "w-4 h-4",
            bookmarked && "fill-red-500 text-red-500"
          )}
        />
      )}
      {bookmarked ? "Tersimpan" : "Simpan"}
    </button>
  )
}