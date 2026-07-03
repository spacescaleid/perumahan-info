"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/ui-custom/ConfirmDialog"

interface DeleteListingButtonProps {
  listingId: string
  listingTitle: string
  variant?: "icon" | "full"
}

export function DeleteListingButton({
  listingId,
  listingTitle,
  variant = "icon",
}: DeleteListingButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Kalau di halaman edit, redirect ke listing setelah delete
  const isOnEditPage = pathname.includes("/edit")

  const handleDelete = async () => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal menghapus listing")
        setLoading(false)
        return
      }

      setOpen(false)

      if (isOnEditPage) {
        router.push("/dashboard/listing")
      } else {
        router.refresh()
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
    }
  }

  return (
    <>
      {variant === "icon" ? (
        <button
          onClick={() => setOpen(true)}
          title="Hapus listing"
          aria-label={`Hapus listing ${listingTitle}`}
          className="p-1.5 rounded-md hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-md border border-red-200 hover:bg-red-50 text-red-600 text-xs font-medium transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Hapus
        </button>
      )}

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Listing?"
        description={
          error
            ? `❌ ${error}`
            : `Listing "${listingTitle}" akan dihapus permanen dan tidak bisa dikembalikan. Foto dan semua informasi akan hilang.`
        }
        confirmText="Ya, Hapus Listing"
        cancelText="Batal"
        variant="danger"
        loading={loading}
      />
    </>
  )
}