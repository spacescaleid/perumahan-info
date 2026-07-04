import type { Metadata } from "next"
import Link from "next/link"
import { Mail, MessageCircle, ArrowLeft } from "lucide-react"
import { WHATSAPP_ADMIN } from "@/config/rekening"

export const metadata: Metadata = {
  title: "Lupa Password",
}

export default function LupaPasswordPage() {
  const waMessage = encodeURIComponent(
    "Halo admin, saya lupa password akun perumahan.info. Email saya: [tulis email kamu]"
  )
  const waLink = `https://wa.me/${WHATSAPP_ADMIN}?text=${waMessage}`

  return (
    <div className="w-full max-w-md px-4">
      <div className="bg-white rounded-xl border border-warm-border shadow-sm p-6 md:p-8">
        <Link
          href="/auth/masuk"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Masuk
        </Link>

        <div className="mb-6">
          <div className="w-12 h-12 rounded-full bg-forest-light flex items-center justify-center mb-3">
            <Mail className="w-5 h-5 text-forest" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Lupa Password?
          </h1>
          <p className="text-sm text-gray-600">
            Untuk sementara, reset password dilakukan manual oleh admin.
            Hubungi kami via WhatsApp dengan menyebutkan email kamu.
          </p>
        </div>

        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-wa hover:brightness-95 text-white font-semibold text-sm transition-colors"
        >
          <MessageCircle className="w-4 h-4" fill="currentColor" />
          Hubungi Admin via WhatsApp
        </a>

        <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs">
          <p className="font-semibold mb-1">Yang perlu kamu siapkan:</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Email yang terdaftar</li>
            <li>Nama sesuai profil</li>
            <li>Nomor WhatsApp yang terdaftar</li>
          </ul>
          <p className="mt-2 text-blue-700">
            Admin akan verifikasi identitas kamu sebelum reset password.
          </p>
        </div>

        <p className="text-sm text-center text-gray-600 mt-6">
          Sudah ingat password?{" "}
          <Link
            href="/auth/masuk"
            className="text-forest hover:text-forest-dark font-semibold"
          >
            Masuk sekarang
          </Link>
        </p>
      </div>
    </div>
  )
}