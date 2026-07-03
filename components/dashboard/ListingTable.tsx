import Link from "next/link"
import Image from "next/image"
import { Edit, Eye, ExternalLink } from "lucide-react"
import { PropertyBadge } from "@/components/ui-custom/PropertyBadge"
import { PhotoPlaceholder } from "@/components/ui-custom/PhotoPlaceholder"
import { DeleteListingButton } from "./DeleteListingButton"
import { StatusListingButton } from "./StatusListingButton"
import { UpgradeMenu } from "./UpgradeMenu"
import { formatRupiahSingkat } from "@/lib/formatRupiah"
import { formatTanggalSingkat } from "@/lib/utils"
import { parseFoto } from "@/lib/utils"

interface Listing {
  id: string
  judul: string
  slug: string
  harga: number
  kota: string
  provinsi: string
  foto: string
  tipeIklan: string
  status: string
  createdAt: Date
  expiredAt: Date | null
}

interface ListingTableProps {
  listings: Listing[]
}

export function ListingTable({ listings }: ListingTableProps) {
  if (listings.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
        <div className="text-4xl mb-3">📋</div>
        <h3 className="font-bold text-gray-900 mb-1">
          Belum ada listing
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Pasang iklan pertama kamu untuk mulai jual properti.
        </p>
        <Link
          href="/dashboard/listing/baru"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm"
        >
          Pasang Iklan Sekarang
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-warm-border overflow-hidden">
      {/* Mobile: Card list */}
      <div className="md:hidden divide-y divide-warm-border">
        {listings.map((listing) => {
          const foto = parseFoto(listing.foto)[0]
          const bisaUpgrade = listing.tipeIklan !== "PREMIUM"

          return (
            <div key={listing.id} className="p-4">
              <div className="flex gap-3">
                {foto ? (
                  <div className="w-20 h-20 rounded-md overflow-hidden bg-warm-sand shrink-0 relative">
                    <Image
                      src={foto}
                      alt={listing.judul}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-md overflow-hidden shrink-0">
                    <PhotoPlaceholder aspectRatio="square" size="sm" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">
                    {listing.judul}
                  </h3>
                  <div className="text-forest font-bold text-sm mt-0.5">
                    {formatRupiahSingkat(listing.harga)}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {listing.kota}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <PropertyBadge tipe={listing.tipeIklan as any} size="sm" />
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <StatusListingButton
                  listingId={listing.id}
                  currentStatus={listing.status}
                  variant="full"
                />
              </div>

              {bisaUpgrade && (
                <div className="mt-2">
                  <UpgradeMenu
                    listingId={listing.id}
                    currentTipe={listing.tipeIklan}
                    variant="full"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 mt-2">
                <Link
                  href={`/rumah/${listing.slug}`}
                  target="_blank"
                  className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-md border border-warm-border text-xs font-medium hover:bg-warm-sand"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Lihat
                </Link>
                <Link
                  href={`/dashboard/listing/${listing.id}/edit`}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-md bg-forest text-white text-xs font-medium"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit
                </Link>
                <DeleteListingButton
                  listingId={listing.id}
                  listingTitle={listing.judul}
                  variant="full"
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Desktop: Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-warm-sand border-b border-warm-border">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Properti
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Harga
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Tipe
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Diposting
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-border">
            {listings.map((listing) => {
              const foto = parseFoto(listing.foto)[0]
              const bisaUpgrade = listing.tipeIklan !== "PREMIUM"

              return (
                <tr key={listing.id} className="hover:bg-warm-sand/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {foto ? (
                        <div className="w-12 h-12 rounded-md overflow-hidden bg-warm-sand shrink-0 relative">
                          <Image
                            src={foto}
                            alt={listing.judul}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-md overflow-hidden shrink-0">
                          <PhotoPlaceholder aspectRatio="square" size="sm" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-900 line-clamp-1 max-w-xs">
                          {listing.judul}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {listing.kota}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-forest">
                    {formatRupiahSingkat(listing.harga)}
                  </td>
                  <td className="px-4 py-3">
                    <PropertyBadge tipe={listing.tipeIklan as any} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <StatusListingButton
                      listingId={listing.id}
                      currentStatus={listing.status}
                      variant="compact"
                    />
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {formatTanggalSingkat(listing.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {bisaUpgrade && (
                        <UpgradeMenu
                          listingId={listing.id}
                          currentTipe={listing.tipeIklan}
                          variant="icon"
                        />
                      )}
                      <Link
                        href={`/rumah/${listing.slug}`}
                        target="_blank"
                        title="Lihat listing"
                        className="p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/dashboard/listing/${listing.id}/edit`}
                        title="Edit listing"
                        className="p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <DeleteListingButton
                        listingId={listing.id}
                        listingTitle={listing.judul}
                        variant="icon"
                      />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}