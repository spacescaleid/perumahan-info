"use client"

import { useState, FormEvent } from "react"
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Shield,
} from "lucide-react"
import { validasiGantiPassword } from "@/lib/validations"
import { cn } from "@/lib/utils"

export function GantiPasswordForm() {
  const [loading, setLoading] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState("")
  const [sukses, setSukses] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState({
    lama: false,
    baru: false,
    konfirmasi: false,
  })
  const [formData, setFormData] = useState({
    passwordLama: "",
    passwordBaru: "",
    konfirmasiPassword: "",
  })

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: "" })
    if (errorGlobal) setErrorGlobal("")
    if (sukses) setSukses("")
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const validation = validasiGantiPassword(formData)
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    setLoading(true)
    setErrorGlobal("")
    setSukses("")

    try {
      const response = await fetch("/api/user/profil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setErrorGlobal(result.error || "Gagal mengubah password")
        setLoading(false)
        return
      }

      setSukses("Password berhasil diubah. Gunakan password baru saat login berikutnya.")
      setFormData({
        passwordLama: "",
        passwordBaru: "",
        konfirmasiPassword: "",
      })
      setLoading(false)
    } catch (error) {
      setErrorGlobal("Terjadi kesalahan jaringan. Coba lagi.")
      setLoading(false)
    }
  }

  const togglePassword = (field: "lama" | "baru" | "konfirmasi") => {
    setShowPassword({ ...showPassword, [field]: !showPassword[field] })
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

      {/* Password Lama */}
      <div>
        <label
          htmlFor="passwordLama"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Password Lama
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="passwordLama"
            type={showPassword.lama ? "text" : "password"}
            autoComplete="current-password"
            value={formData.passwordLama}
            onChange={(e) => handleChange("passwordLama", e.target.value)}
            placeholder="Masukkan password saat ini"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.passwordLama
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
          <button
            type="button"
            onClick={() => togglePassword("lama")}
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword.lama ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.passwordLama && (
          <p className="text-xs text-red-600 mt-1">{errors.passwordLama}</p>
        )}
      </div>

      {/* Password Baru */}
      <div>
        <label
          htmlFor="passwordBaru"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Password Baru
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="passwordBaru"
            type={showPassword.baru ? "text" : "password"}
            autoComplete="new-password"
            value={formData.passwordBaru}
            onChange={(e) => handleChange("passwordBaru", e.target.value)}
            placeholder="Minimal 8 karakter"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.passwordBaru
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
          <button
            type="button"
            onClick={() => togglePassword("baru")}
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword.baru ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.passwordBaru && (
          <p className="text-xs text-red-600 mt-1">{errors.passwordBaru}</p>
        )}
      </div>

      {/* Konfirmasi Password */}
      <div>
        <label
          htmlFor="konfirmasiPassword"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Konfirmasi Password Baru
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="konfirmasiPassword"
            type={showPassword.konfirmasi ? "text" : "password"}
            autoComplete="new-password"
            value={formData.konfirmasiPassword}
            onChange={(e) => handleChange("konfirmasiPassword", e.target.value)}
            placeholder="Ulangi password baru"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.konfirmasiPassword
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
          <button
            type="button"
            onClick={() => togglePassword("konfirmasi")}
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword.konfirmasi ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.konfirmasiPassword && (
          <p className="text-xs text-red-600 mt-1">
            {errors.konfirmasiPassword}
          </p>
        )}
      </div>

      {/* Info keamanan */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
        <Shield className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="text-xs">
          <p className="font-semibold mb-0.5">Tips password aman:</p>
          <ul className="list-disc list-inside space-y-0.5 text-blue-700">
            <li>Kombinasi huruf besar, kecil, angka, dan simbol</li>
            <li>Jangan pakai password yang sama dengan akun lain</li>
            <li>Minimal 8 karakter (lebih panjang lebih baik)</li>
          </ul>
        </div>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Mengubah password...
            </>
          ) : (
            "Ubah Password"
          )}
        </button>
      </div>
    </form>
  )
}