"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  MoreVertical,
  Ban,
  CheckCircle2,
  Trash2,
  X,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface AdminUserActionsProps {
  userId: string
  userName: string
  userEmail: string
  isSuspended: boolean
  totalListing: number
}

export function AdminUserActions({
  userId,
  userName,
  userEmail,
  isSuspended,
  totalListing,
}: AdminUserActionsProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialog, setDialog] = useState<"suspend" | "unsuspend" | "delete" | null>(null)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [menuOpen])

  const closeDialog = () => {
    setDialog(null)
    setReason("")
    setError("")
  }

  const handleSuspendToggle = async (action: "suspend" | "unsuspend") => {
    if (action === "suspend" && (!reason.trim() || reason.trim().length < 5)) {
      setError("Alasan wajib diisi (min 5 karakter)")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal memproses")
        setLoading(false)
        return
      }

      closeDialog()
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!reason.trim() || reason.trim().length < 5) {
      setError("Alasan wajib diisi (min 5 karakter)")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal menghapus user")
        setLoading(false)
        return
      }

      closeDialog()
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
    }
  }

  return (
    <>
      <div className="relative shrink-0" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-warm-border z-20 overflow-hidden">
            {isSuspended ? (
              <button
                onClick={() => {
                  setDialog("unsuspend")
                  setMenuOpen(false)
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-warm-sand text-left"
              >
                <CheckCircle2 className="w-4 h-4 text-forest" />
                Unsuspend User
              </button>
            ) : (
              <button
                onClick={() => {
                  setDialog("suspend")
                  setMenuOpen(false)
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-warm-sand text-left"
              >
                <Ban className="w-4 h-4 text-amber-600" />
                Suspend User
              </button>
            )}
            <div className="border-t border-warm-border" />
            <button
              onClick={() => {
                setDialog("delete")
                setMenuOpen(false)
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
            >
              <Trash2 className="w-4 h-4" />
              Hapus User
            </button>
          </div>
        )}
      </div>

      {/* Dialog */}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !loading && closeDialog()}
          />

          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl">
            <button
              onClick={closeDialog}
              disabled={loading}
              className="absolute top-3 right-3 p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div
                  className={cn(
                    "w-11 h-11 rounded-full flex items-center justify-center shrink-0",
                    dialog === "delete" && "bg-red-100",
                    dialog === "suspend" && "bg-amber-100",
                    dialog === "unsuspend" && "bg-forest-light"
                  )}
                >
                  {dialog === "delete" && <Trash2 className="w-5 h-5 text-red-600" />}
                  {dialog === "suspend" && <Ban className="w-5 h-5 text-amber-600" />}
                  {dialog === "unsuspend" && <CheckCircle2 className="w-5 h-5 text-forest" />}
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-gray-900 mb-1">
                    {dialog === "delete" && "Hapus User?"}
                    {dialog === "suspend" && "Suspend User?"}
                    {dialog === "unsuspend" && "Unsuspend User?"}
                  </h2>
                  <p className="text-sm text-gray-600">
                    <strong>{userName}</strong> ({userEmail})
                  </p>
                </div>
              </div>

              {dialog === "delete" && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
                  <p className="font-semibold mb-1">⚠️ Peringatan:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>{totalListing} listing akan ikut terhapus</li>
                    <li>Semua transaksi & bookmark akan hilang</li>
                    <li>User tidak bisa daftar ulang dengan email yang sama</li>
                    <li>Aksi ini tidak bisa di-undo</li>
                  </ul>
                </div>
              )}

              {dialog === "suspend" && (
                <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <p className="font-semibold mb-1">Efek suspend:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Semua {totalListing} listing user akan di-nonaktifkan</li>
                    <li>User masih bisa login, tapi tidak bisa post/edit</li>
                    <li>User akan lihat pesan alasan suspend saat login</li>
                  </ul>
                </div>
              )}

              {dialog !== "unsuspend" && (
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                    Alasan {dialog === "delete" ? "Penghapusan" : "Suspend"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value)
                      if (error) setError("")
                    }}
                    placeholder={
                      dialog === "delete"
                        ? "Contoh: Multiple violations, spam berulang, akun palsu"
                        : "Contoh: Melanggar aturan, konten mencurigakan"
                    }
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
                </div>
              )}

              {dialog === "unsuspend" && (
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Contoh: Sudah klarifikasi via WA"
                    disabled={loading}
                    className="w-full px-3 py-2 rounded-lg border border-warm-border text-sm focus:outline-none focus:ring-1 focus:border-forest focus:ring-forest"
                  />
                </div>
              )}

              {error && (
                <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <button
                  onClick={closeDialog}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg border border-warm-border hover:bg-warm-sand text-gray-900 font-medium text-sm disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    if (dialog === "delete") handleDelete()
                    else if (dialog === "suspend") handleSuspendToggle("suspend")
                    else handleSuspendToggle("unsuspend")
                  }}
                  disabled={loading}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed",
                    dialog === "delete" && "bg-red-600 hover:bg-red-700",
                    dialog === "suspend" && "bg-amber-600 hover:bg-amber-700",
                    dialog === "unsuspend" && "bg-forest hover:bg-forest-dark"
                  )}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {dialog === "delete" && "Ya, Hapus User"}
                  {dialog === "suspend" && "Ya, Suspend"}
                  {dialog === "unsuspend" && "Ya, Unsuspend"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}