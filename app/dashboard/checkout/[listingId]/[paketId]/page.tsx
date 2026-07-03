import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, AlertTriangle } from "lucide-react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { DAFTAR_PAKET } from "@/config/paket"
import { CheckoutForm } from "@/components/forms/CheckoutForm"

export const metadata: Metadata = {
  title: "Checkout Pembayaran",
}

const PAKET_HIERARCHY: Record<string, number> = {
  GRATIS: 1,
  MENENGAH: 2,
  PREMIUM: 3,
}

interface PageProps {
  params: Promise<{ listingId: string; paketId: string }>
}

export default async function CheckoutPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const { listingId, paketId } = await params

  const paket = DAFTAR_PAKET.find((p) => p.id === paketId)
  if (!paket || paket.id === "GRATIS") notFound()

  const listing = await db.listing.findUnique({
    where: { id: listingId },
  })
  if (!listing) notFound()
  if (listing.userId !== session.user.id) redirect("/dashboard/listing")

  // Validasi upgrade path
  const currentLevel = PAKET_HIERARCHY[listing.tipeIklan] || 1
  const targetLevel = PAKET_HIERARCHY[paketId] || 1

  if (targetLevel <= currentLevel) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/dashboard/listing"
            className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Listing Saya
          </Link>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-lg font-bold text-amber-900 mb-1">
                Tidak Bisa Upgrade
              </h1>
              <p className="text-sm text-amber-800 mb-4">
                {listing.tipeIklan === paketId
                  ? `Listing ini sudah paket ${paket.nama}.`
                  : `Kamu tidak bisa downgrade dari ${listing.tipeIklan} ke ${paketId}.`}
              </p>
              <Link
                href="/dashboard/listing"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm"
              >
                Kembali ke Listing
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/listing"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Listing Saya
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {listing.tipeIklan === "GRATIS"
            ? `Upgrade ke Paket ${paket.nama}`
            : `Upgrade dari ${listing.tipeIklan} ke ${paket.nama}`}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Selesaikan pembayaran untuk upgrade listing kamu.
        </p>
      </div>

      <CheckoutForm
        listingId={listingId}
        listingJudul={listing.judul}
        paket={paket}
      />
    </div>
  )
}