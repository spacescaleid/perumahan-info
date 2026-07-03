"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  User,
  Mail,
  Phone,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import { validasiUpdateProfil } from "@/lib/validations"
import { cn } from "@/lib/utils"

interface ProfilFormProps {
  initialData: {
    nama: string
    email: string
    whatsapp: string
  }
}

export function ProfilForm({ initialData }: ProfilFormProps) {
  const router = useRouter()
  const { update } = useSession()

  const [loading, setLoading] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState("")
  const [sukses, setSukses] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    nama: initialData.nama,
    whatsapp: initialData.whatsapp,
  })

  const isChanged =
    formData.nama !== initialData.nama ||
    formData.whatsapp !== initialData.whatsapp

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: "" })
    if (errorGlobal) setErrorGlobal("")
    if (sukses) setSukses("")
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const validation = validasiUpdateProfil(formData)
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    setLoading(true)
    setErrorGlobal("")
    setSukses("")

    try {
      const response = await fetch("/api/user/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setErrorGlobal(result.error || "Gagal memperbarui profil")
        setLoading(false)
        return
      }

      // Update session supaya navbar juga refresh
      await update({ name: formData.nama })

      setSukses("Profil berhasil diperbarui")
      setLoading(false)
      router.refresh()
    } catch (error) {
      setErrorGlobal("Terjadi kesalahan jaringan. Coba lagi.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errorGlobal && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{errorGlobal}</span>
        </div>
      )}

      {sukses && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-forest-light border border-forest text-forest-dark">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{sukses}</span>
        </div>
      )}

      {/* Nama */}
      <div>
        <label
          htmlFor="nama"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Nama Lengkap
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="nama"
            type="text"
            value={formData.nama}
            onChange={(e) => handleChange("nama", e.target.value)}
            placeholder="Nama sesuai KTP"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-3 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.nama
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
        </div>
        {errors.nama && (
          <p className="text-xs text-red-600 mt-1">{errors.nama}</p>
        )}
      </div>

      {/* Email (read-only) */}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="email"
            type="email"
            value={initialData.email}
            disabled
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-warm-border bg-warm-sand text-sm text-gray-600 cursor-not-allowed"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Email tidak bisa diubah. Kalau perlu ganti, hubungi admin.
        </p>
      </div>

      {/* WhatsApp */}
      <div>
        <label
          htmlFor="whatsapp"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Nomor WhatsApp
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="whatsapp"
            type="tel"
            value={formData.whatsapp}
            onChange={(e) => handleChange("whatsapp", e.target.value)}
            placeholder="081234567890"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-3 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.whatsapp
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Nomor ini akan tampil di semua listing kamu untuk kontak pembeli.
        </p>
        {errors.whatsapp && (
          <p className="text-xs text-red-600 mt-1">{errors.whatsapp}</p>
        )}
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={loading || !isChanged}
          className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            "Simpan Perubahan"
          )}
        </button>
      </div>
    </form>
  )
}