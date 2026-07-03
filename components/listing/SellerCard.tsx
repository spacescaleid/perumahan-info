import { User, Calendar } from "lucide-react"
import { WhatsAppButton } from "@/components/ui-custom/WhatsAppButton"
import { formatTanggalSingkat } from "@/lib/utils"

interface SellerCardProps {
  nama: string
  whatsapp: string
  memberSejak: Date
  totalListing?: number
  judulListing: string
  kota: string
  provinsi: string
  harga: number
  slug: string
}

export function SellerCard({
  nama,
  whatsapp,
  memberSejak,
  totalListing,
  judulListing,
  kota,
  provinsi,
  harga,
  slug,
}: SellerCardProps) {
  return (
    <div className="bg-white rounded-lg border border-warm-border p-5 space-y-4">
      {/* Header */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Diposting oleh
        </div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-forest-light flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-forest" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-900 truncate">
              {nama}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <Calendar className="w-3 h-3" />
              <span>Bergabung {formatTanggalSingkat(memberSejak)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Info kecil */}
      {totalListing !== undefined && totalListing > 1 && (
        <div className="text-sm text-gray-600 border-t border-warm-border pt-3">
          Memiliki <span className="font-semibold text-gray-900">{totalListing} listing</span> aktif
        </div>
      )}

      {/* CTA WhatsApp */}
      <div className="pt-2">
        <WhatsAppButton
          nomor={whatsapp}
          judulListing={judulListing}
          kota={kota}
          provinsi={provinsi}
          harga={harga}
          slug={slug}
        />
        <p className="text-xs text-gray-500 text-center mt-2">
          Sebutkan bahwa kamu dari perumahan.info
        </p>
      </div>
    </div>
  )
}