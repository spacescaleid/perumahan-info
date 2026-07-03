"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"
import {
  Trash2,
  AlertTriangle,
  Loader2,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react"
import { ConfirmDialog } from "@/components/ui-custom/ConfirmDialog"
import { cn } from "@/lib/utils"

interface DeleteAccountFormProps {
  totalListing: number
}

export function DeleteAccountForm({ totalListing }: DeleteAccountFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState("")
  const [openDialog, setOpenDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleShowDialog = () => {
    if (!password) {
      setError("Masukkan password kamu untuk konfirmasi")
      return
    }
    setError("")
    setOpenDialog(true)
  }

  const handleDelete = async () => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/user", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal menghapus akun")
        setLoading(false)
        setOpenDialog(false)
        return
      }

      // Logout dan redirect ke homepage
      await signOut({ callbackUrl: "/" })
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
      setOpenDialog(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Warning */}
      <div className="flex items-start gap-2 p-4 rounded-lg bg-red-50 border border-red-200">
        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
        <div className="text-sm text-red-800">
          <p className="font-semibold mb-2">Peringatan sebelum menghapus akun:</p>
          <ul className="list-disc list-inside space-y-1 text-red-700">
            <li>Semua data akan dihapus <strong>permanen</strong></li>
            {totalListing > 0 && (
              <li>
                <strong>{totalListing} listing</strong> milik kamu akan ikut terhapus
              </li>
            )}
            <li>Foto-foto yang di-upload tidak bisa dikembalikan</li>
            <li>Kamu tidak bisa daftar ulang dengan email yang sama</li>
            <li>Aksi ini <strong>tidak bisa di-undo</strong></li>
          </ul>
        </div>
      </div>

      {/* Password input */}
      <div>
        <label
          htmlFor="passwordDelete"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Masukkan Password Kamu
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="passwordDelete"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError("")
            }}
            placeholder="Password saat ini"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              error
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-red-500 focus:ring-red-500"
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      </div>

      {/* Delete button */}
      <button
        type="button"
        onClick={handleShowDialog}
        disabled={loading || !password}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Menghapus akun...
          </>
        ) : (
          <>
            <Trash2 className="w-4 h-4" />
            Hapus Akun Saya
          </>
        )}
      </button>

      {/* Confirmation dialog */}
      <ConfirmDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onConfirm={handleDelete}
        title="Hapus Akun Permanen?"
        description={
          totalListing > 0
            ? `Kamu akan menghapus akun beserta ${totalListing} listing yang ada. Aksi ini TIDAK BISA di-undo.`
            : `Kamu akan menghapus akun secara permanen. Aksi ini TIDAK BISA di-undo.`
        }
        confirmText="Ya, Hapus Akun Saya"
        cancelText="Batal"
        variant="danger"
        requireTypeToConfirm="HAPUS AKUN"
        loading={loading}
      />
    </div>
  )
}