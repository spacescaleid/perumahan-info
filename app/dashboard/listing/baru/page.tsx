import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ListingForm } from "@/components/forms/ListingForm"

export const metadata: Metadata = {
  title: "Pasang Iklan Baru",
}

export default function PasangIklanBaruPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/listing"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Listing Saya
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          Pasang Iklan Baru
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Isi detail properti kamu dengan lengkap agar mudah ditemukan pembeli.
        </p>
      </div>

      {/* Form */}
      <ListingForm mode="create" />
    </div>
  )
}