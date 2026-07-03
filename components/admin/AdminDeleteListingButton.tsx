"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2, AlertTriangle, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface AdminDeleteListingButtonProps {
  listingId: string
  listingTitle: string
  ownerName: string
}

export function AdminDeleteListingButton({
  listingId,
  listingTitle,
  ownerName,
}: AdminDeleteListingButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleDelete = async () => {
    if (!reason.trim() || reason.trim().length < 5) {
      setError("Alasan wajib diisi (min 5 karakter)")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/listings/${listingId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reason.trim() }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal menghapus listing")
        setLoading(false)
        return
      }

      setOpen(false)
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Hapus listing (Admin)"
        className="p-1.5 rounded-md hover:bg-red-50 text-red-600 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !loading && setOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl">
            <button
              onClick={() => setOpen(false)}
              disabled={loading}
              className="absolute top-3 right-3 p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-gray-900 mb-1">
                    Hapus Listing sebagai Admin?
                  </h2>
                  <p className="text-sm text-gray-600">
                    Listing <strong>&quot;{listingTitle}&quot;</strong> milik{" "}
                    <strong>{ownerName}</strong> akan dihapus permanen.
                  </p>
                </div>
              </div>

              <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                <p className="text-xs">
                  ⚠️ Aksi ini akan tercatat di log aktivitas admin dengan alasan yang kamu berikan.
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Alasan Penghapusan <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value)
                    if (error) setError("")
                  }}
                  placeholder="Contoh: Konten spam, foto tidak sesuai, listing duplikat, dll"
                  rows={3}
                  disabled={loading}
                  autoFocus
                  className={cn(
                    "w-full px-3 py-2 rounded-lg border text-sm resize-none",
                    "focus:outline-none focus:ring-1",
                    error
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                      : "border-warm-border focus:border-forest focus:ring-forest"
                  )}
                />
                {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setOpen(false)}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg border border-warm-border hover:bg-warm-sand text-gray-900 font-medium text-sm disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading || reason.trim().length < 5}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Ya, Hapus Listing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}