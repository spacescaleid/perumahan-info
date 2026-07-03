import type { Metadata } from "next"
import { RegisterForm } from "@/components/forms/RegisterForm"

export const metadata: Metadata = {
  title: "Daftar Akun",
  description:
    "Daftar akun perumahan.info gratis untuk mulai pasang iklan properti.",
}

export default function DaftarPage() {
  return (
    <div className="w-full max-w-md px-4">
      <div className="bg-white rounded-xl border border-warm-border shadow-sm p-6 md:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Buat akun baru
          </h1>
          <p className="text-sm text-gray-600">
            Daftar gratis dan langsung bisa pasang iklan properti.
          </p>
        </div>

        {/* Form */}
        <RegisterForm />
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