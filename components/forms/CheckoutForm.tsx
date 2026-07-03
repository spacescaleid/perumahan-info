"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowRight,
  AlertCircle,
  Loader2,
  CreditCard,
  Info,
  Star,
  Sparkles,
} from "lucide-react"
import { formatRupiah } from "@/lib/formatRupiah"
import type { PaketIklan } from "@/types"

interface CheckoutFormProps {
  listingId: string
  listingJudul: string
  paket: PaketIklan
}

export function CheckoutForm({
  listingId,
  listingJudul,
  paket,
}: CheckoutFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [existingKode, setExistingKode] = useState<string | null>(null)

  const Icon = paket.id === "PREMIUM" ? Star : Sparkles

  const handleSubmit = async () => {
    setLoading(true)
    setError("")
    setExistingKode(null)

    try {
      const response = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, paketId: paket.id }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal membuat transaksi")
        if (result.data?.existingKode) {
          setExistingKode(result.data.existingKode)
        }
        setLoading(false)
        return
      }

      router.push(`/dashboard/transaksi/${result.data.kode}`)
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
      <div className="space-y-4">
        <div className="bg-white rounded-lg border border-warm-border p-5">
          <h2 className="font-bold text-gray-900 mb-3">Detail Paket</h2>

          <div className="flex items-start gap-4 mb-4">
            <div
              className={`w-14 h-14 rounded-lg flex items-center justify-center shrink-0 ${
                paket.id === "PREMIUM"
                  ? "bg-premium-border/20"
                  : "bg-menengah-border/20"
              }`}
            >
              <Icon
                className={`w-7 h-7 ${
                  paket.id === "PREMIUM"
                    ? "text-premium-border"
                    : "text-menengah-border"
                }`}
              />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-gray-900">
                Paket {paket.nama}
              </div>
              <p className="text-sm text-gray-600 mt-0.5">
                {paket.deskripsi}
              </p>
            </div>
          </div>

          <div className="border-t border-warm-border pt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">
              Yang kamu dapatkan:
            </h3>
            <ul className="space-y-1.5">
              {paket.fitur.map((fitur, idx) => (
                <li
                  key={idx}
                  className="text-sm text-gray-700 flex items-start gap-2"
                >
                  <span className="text-forest mt-0.5">✓</span>
                  <span>{fitur}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-warm-border p-5">
          <h2 className="font-bold text-gray-900 mb-3">Listing yang Di-upgrade</h2>
          <div className="p-3 rounded-lg bg-warm-sand">
            <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
              Judul Listing
            </div>
            <div className="font-semibold text-gray-900">{listingJudul}</div>
          </div>
        </div>

        <div className="flex items-start gap-2 p-4 rounded-lg bg-blue-50 border border-blue-200">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Cara kerja pembayaran:</p>
            <ol className="list-decimal list-inside space-y-0.5 text-blue-700">
              <li>Klik "Lanjut ke Pembayaran"</li>
              <li>Kamu akan dapat kode invoice dan instruksi transfer</li>
              <li>Transfer ke rekening yang tersedia</li>
              <li>Upload bukti transfer</li>
              <li>Admin verifikasi (max 1x24 jam)</li>
              <li>Listing otomatis di-upgrade</li>
            </ol>
          </div>
        </div>
      </div>

      <div>
        <div className="lg:sticky lg:top-24 bg-white rounded-lg border border-warm-border p-5">
          <h2 className="font-bold text-gray-900 mb-4">Ringkasan Pembayaran</h2>

          <div className="space-y-2.5 pb-4 border-b border-warm-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Paket {paket.nama}</span>
              <span className="font-semibold text-gray-900">
                {formatRupiah(paket.harga)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Durasi tayang</span>
              <span className="font-semibold text-gray-900">
                {paket.durasiHari} hari
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Biaya admin</span>
              <span className="font-semibold text-forest">Gratis</span>
            </div>
          </div>

          <div className="flex items-center justify-between py-4 border-b border-warm-border">
            <span className="font-bold text-gray-900">Total Bayar</span>
            <span className="text-2xl font-bold text-forest">
              {formatRupiah(paket.harga)}
            </span>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <div className="flex items-start gap-2 text-red-800">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
              {existingKode && (
                <Link
                  href={`/dashboard/transaksi/${existingKode}`}
                  className="mt-2 inline-block text-sm font-semibold text-red-700 hover:underline"
                >
                  Lihat transaksi aktif →
                </Link>
              )}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Lanjut ke Pembayaran
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            Dengan melanjutkan, kamu setuju dengan{" "}
            <Link href="/syarat" className="text-forest hover:underline">
              syarat & ketentuan
            </Link>{" "}
            kami.
          </p>
        </div>
      </div>
    </div>
  )
}