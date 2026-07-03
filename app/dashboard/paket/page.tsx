import type { Metadata } from "next"
import { PaketCard } from "@/components/dashboard/PaketCard"
import { DAFTAR_PAKET } from "@/config/paket"
import { Check, Info } from "lucide-react"

export const metadata: Metadata = {
  title: "Paket Iklan",
}

const perbandingan = [
  { label: "Iklan tayang", gratis: "14 hari", menengah: "30 hari", premium: "30 hari" },
  { label: "Jumlah foto", gratis: "5 foto", menengah: "10 foto", premium: "20 foto" },
  { label: "Posisi listing", gratis: "Bawah", menengah: "Tengah", premium: "Paling atas" },
  { label: "Badge khusus", gratis: false, menengah: true, premium: true },
  { label: "Tombol WA di kartu", gratis: false, menengah: false, premium: true },
  { label: "Preview 2 foto", gratis: false, menengah: false, premium: true },
  { label: "Prioritas pencarian", gratis: false, menengah: true, premium: true },
]

export default function PaketPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-block px-3 py-1 rounded-full bg-forest-light text-forest text-xs font-semibold mb-3">
          PILIH PAKET
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Naikkan visibilitas iklan kamu
        </h1>
        <p className="text-gray-600">
          Upgrade ke paket berbayar untuk tampil lebih atas dan menjangkau lebih banyak pembeli.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {DAFTAR_PAKET.map((paket) => (
          <PaketCard key={paket.id} paket={paket} />
        ))}
      </div>

      {/* Info bayar */}
      <div className="bg-forest-light border border-forest rounded-lg p-4 flex items-start gap-3 max-w-3xl mx-auto">
        <Info className="w-5 h-5 text-forest shrink-0 mt-0.5" />
        <div className="text-sm text-forest-dark">
          <p className="font-semibold mb-1">Cara upgrade paket berbayar:</p>
          <p>
            Klik tombol "Hubungi Admin" di kartu paket, lalu kirim detail iklan yang mau di-upgrade. Admin akan bantu proses pembayaran manual (transfer bank / e-wallet). Iklan akan otomatis di-upgrade dalam 1x24 jam setelah pembayaran diterima.
          </p>
        </div>
      </div>

      {/* Perbandingan */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">
          Perbandingan Fitur
        </h2>
        <div className="bg-white rounded-lg border border-warm-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-warm-sand">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">
                  Fitur
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900">
                  Gratis
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-menengah-text">
                  Unggulan
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-premium-text">
                  Premium
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-border">
              {perbandingan.map((row, idx) => (
                <tr key={idx} className="text-sm">
                  <td className="px-4 py-3 text-gray-700">{row.label}</td>
                  <td className="px-4 py-3 text-center">
                    {typeof row.gratis === "boolean" ? (
                      row.gratis ? (
                        <Check className="w-4 h-4 text-forest mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )
                    ) : (
                      <span className="text-gray-600">{row.gratis}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {typeof row.menengah === "boolean" ? (
                      row.menengah ? (
                        <Check className="w-4 h-4 text-forest mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )
                    ) : (
                      <span className="text-gray-900 font-semibold">
                        {row.menengah}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {typeof row.premium === "boolean" ? (
                      row.premium ? (
                        <Check className="w-4 h-4 text-forest mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )
                    ) : (
                      <span className="text-gray-900 font-semibold">
                        {row.premium}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}