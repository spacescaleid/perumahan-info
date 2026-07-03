"use client"

import { useState, FormEvent } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import { validasiRegister } from "@/lib/validations"
import { cn } from "@/lib/utils"

export function RegisterForm() {
  const router = useRouter()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    password: "",
    whatsapp: "",
  })

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
    if (errorGlobal) setErrorGlobal("")
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const validation = validasiRegister(formData)
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    setLoading(true)
    setErrorGlobal("")

    try {
      // 1. Register user
      const response = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          email: formData.email.toLowerCase(),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setErrorGlobal(data.error || "Pendaftaran gagal. Coba lagi.")
        setLoading(false)
        return
      }

      // 2. Auto login setelah register berhasil
      const signInResult = await signIn("credentials", {
        email: formData.email.toLowerCase(),
        password: formData.password,
        redirect: false,
      })

      if (signInResult?.error) {
        // Register berhasil tapi auto-login gagal → arahkan ke login
        router.push("/auth/masuk?registered=1")
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      setErrorGlobal("Terjadi kesalahan jaringan. Coba lagi.")
      setLoading(false)
    }
  }

  const passwordStrength = getPasswordStrength(formData.password)

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Global error */}
      {errorGlobal && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{errorGlobal}</span>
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
            autoComplete="name"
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

      {/* Email */}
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
            autoComplete="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="nama@email.com"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-3 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.email
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-600 mt-1">{errors.email}</p>
        )}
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
            autoComplete="tel"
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
          Nomor ini akan tampil di listing untuk kontak pembeli
        </p>
        {errors.whatsapp && (
          <p className="text-xs text-red-600 mt-1">{errors.whatsapp}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-gray-900 mb-1.5"
        >
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={formData.password}
            onChange={(e) => handleChange("password", e.target.value)}
            placeholder="Minimal 8 karakter"
            disabled={loading}
            className={cn(
              "w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm",
              "focus:outline-none focus:ring-1 transition-colors",
              errors.password
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-warm-border focus:border-forest focus:ring-forest"
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            tabIndex={-1}
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Password strength indicator */}
        {formData.password && (
          <div className="mt-2">
            <div className="flex gap-1">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    idx < passwordStrength.level
                      ? passwordStrength.color
                      : "bg-gray-200"
                  )}
                />
              ))}
            </div>
            <p className={cn("text-xs mt-1", passwordStrength.textColor)}>
              {passwordStrength.label}
            </p>
          </div>
        )}

        {errors.password && (
          <p className="text-xs text-red-600 mt-1">{errors.password}</p>
        )}
      </div>

      {/* Info privasi */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-forest-light/50 border border-forest-light">
        <CheckCircle2 className="w-4 h-4 text-forest mt-0.5 shrink-0" />
        <p className="text-xs text-forest-dark leading-relaxed">
          Data pribadimu aman. Kami tidak akan membagikan email atau nomor telepon kepada pihak ketiga.
        </p>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sedang mendaftar...
          </>
        ) : (
          "Daftar Sekarang"
        )}
      </button>

      <p className="text-xs text-center text-gray-500">
        Dengan mendaftar, kamu setuju dengan{" "}
        <Link href="/syarat" className="text-forest hover:underline">
          Syarat & Ketentuan
        </Link>{" "}
        kami
      </p>

      {/* Link ke login */}
      <p className="text-sm text-center text-gray-600 pt-2">
        Sudah punya akun?{" "}
        <Link
          href="/auth/masuk"
          className="text-forest hover:text-forest-dark font-semibold"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  )
}

function getPasswordStrength(password: string): {
  level: number
  label: string
  color: string
  textColor: string
} {
  if (password.length === 0) {
    return { level: 0, label: "", color: "", textColor: "" }
  }

  let level = 0
  if (password.length >= 8) level++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) level++
  if (/\d/.test(password) || /[^a-zA-Z0-9]/.test(password)) level++

  if (level === 1) {
    return {
      level: 1,
      label: "Password lemah",
      color: "bg-red-500",
      textColor: "text-red-600",
    }
  }
  if (level === 2) {
    return {
      level: 2,
      label: "Password sedang",
      color: "bg-amber-500",
      textColor: "text-amber-600",
    }
  }
  return {
    level: 3,
    label: "Password kuat",
    color: "bg-forest",
    textColor: "text-forest",
  }
}