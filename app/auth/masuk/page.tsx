import type { Metadata } from "next"
import { Suspense } from "react"
import { LoginForm } from "@/components/forms/LoginForm"
import { CheckCircle2 } from "lucide-react"

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun perumahan.info untuk mulai pasang iklan.",
}

interface PageProps {
  searchParams: Promise<{ registered?: string; callbackUrl?: string }>
}

export default async function MasukPage({ searchParams }: PageProps) {
  const params = await searchParams
  const justRegistered = params.registered === "1"

  return (
    <div className="w-full max-w-md px-4">
      <div className="bg-white rounded-xl border border-warm-border shadow-sm p-6 md:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Selamat datang kembali
          </h1>
          <p className="text-sm text-gray-600">
            Masuk untuk kelola iklan atau pasang listing baru.
          </p>
        </div>

        {/* Notif register berhasil */}
        {justRegistered && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-forest-light border border-forest text-forest-dark mb-4">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="text-sm">
              Pendaftaran berhasil. Silakan masuk dengan akun baru kamu.
            </span>
          </div>
        )}

        {/* Form */}
        <Suspense fallback={<div className="h-64" />}>
          <LoginForm />
        </Suspense>
      </div>

      {/* Info tambahan */}
      <p className="text-center text-xs text-gray-500 mt-6">
        Butuh bantuan?{" "}
        <a
          href="https://wa.me/628123456789"
          target="_blank"
          rel="noopener noreferrer"
          className="text-forest hover:underline"
        >
          Hubungi kami via WhatsApp
        </a>
      </p>
    </div>
  )
}