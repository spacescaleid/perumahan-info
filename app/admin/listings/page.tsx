import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { db } from "@/lib/db"
import { formatRupiahSingkat } from "@/lib/formatRupiah"
import { formatTanggalSingkat, parseFoto } from "@/lib/utils"
import { PropertyBadge } from "@/components/ui-custom/PropertyBadge"
import { PhotoPlaceholder } from "@/components/ui-custom/PhotoPlaceholder"
import { AdminDeleteListingButton } from "@/components/admin/AdminDeleteListingButton"
import { ListChecks, User, ExternalLink, Edit } from "lucide-react"

export const metadata: Metadata = {
  title: "Admin - Semua Listing",
}

interface PageProps {
  searchParams: Promise<{
    status?: string
    tipe?: string
    q?: string
  }>
}

export default async function AdminListingsPage({ searchParams }: PageProps) {
  const params = await searchParams

  const where: any = {}
  if (params.status && params.status !== "ALL") where.status = params.status
  if (params.tipe && params.tipe !== "ALL") where.tipeIklan = params.tipe
  if (params.q) {
    where.OR = [
      { judul: { contains: params.q } },
      { kota: { contains: params.q } },
    ]
  }

  const [listings, totalAll, counts] = await Promise.all([
    db.listing.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        user: { select: { nama: true, email: true, suspended: true } },
      },
    }),
    db.listing.count(),
    db.listing.groupBy({
      by: ["status"],
      _count: true,
    }),
  ])

  const countMap: Record<string, number> = {}
  counts.forEach((c) => {
    countMap[c.status] = c._count
  })

  const statusTabs = [
    { key: "ALL", label: "Semua", count: totalAll },
    { key: "AKTIF", label: "Aktif", count: countMap.AKTIF || 0 },
    { key: "TERJUAL", label: "Terjual", count: countMap.TERJUAL || 0 },
    { key: "NONAKTIF", label: "Non-aktif", count: countMap.NONAKTIF || 0 },
    { key: "EXPIRED", label: "Expired", count: countMap.EXPIRED || 0 },
  ]

  const currentStatus = params.status || "ALL"

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ListChecks className="w-6 h-6 text-forest" />
          <h1 className="text-2xl font-bold text-gray-900">
            Kelola Semua Listing
          </h1>
        </div>
        <p className="text-sm text-gray-600">
          Moderasi listing user. Hapus listing yang melanggar aturan.
        </p>
      </div>

      {/* Search */}
      <form className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={params.q || ""}
          placeholder="Cari judul atau kota..."
          className="flex-1 px-3 py-2 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
        />
        {params.status && (
          <input type="hidden" name="status" value={params.status} />
        )}
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white text-sm font-semibold"
        >
          Cari
        </button>
      </form>

      {/* Tabs status */}
      <div className="flex flex-wrap gap-2 border-b border-warm-border">
        {statusTabs.map((tab) => {
          const isActive = currentStatus === tab.key
          const query = new URLSearchParams()
          if (tab.key !== "ALL") query.set("status", tab.key)
          if (params.q) query.set("q", params.q)

          return (
            <Link
              key={tab.key}
              href={`/admin/listings${query.toString() ? `?${query}` : ""}`}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-forest text-forest"
                  : "border-transparent text-gray-600 hover:text-forest"
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 px-1.5 py-0.5 text-xs rounded-full ${
                  isActive
                    ? "bg-forest text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {tab.count}
              </span>
            </Link>
          )
        })}
      </div>

      {/* List */}
      {listings.length === 0 ? (
        <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
          <div className="text-4xl mb-3">🏠</div>
          <h3 className="font-bold text-gray-900 mb-1">Tidak ada listing</h3>
          <p className="text-sm text-gray-600">
            Belum ada listing yang cocok dengan filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-warm-border overflow-hidden">
          <div className="divide-y divide-warm-border">
            {listings.map((listing) => {
              const foto = parseFoto(listing.foto)[0]

              return (
                <div key={listing.id} className="p-4 hover:bg-warm-sand/30 transition-colors">
                  <div className="flex items-start gap-3">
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
                      <div className="flex items-start gap-2 flex-wrap">
                        <Link
                          href={`/rumah/${listing.slug}`}
                          target="_blank"
                          className="font-semibold text-gray-900 hover:text-forest line-clamp-1"
                        >
                          {listing.judul}
                        </Link>
                        <PropertyBadge tipe={listing.tipeIklan as any} size="sm" />
                        {listing.status !== "AKTIF" && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-sm font-semibold bg-gray-100 text-gray-700">
                            {listing.status}
                          </span>
                        )}
                      </div>

                      <div className="text-forest font-bold text-sm mt-0.5">
                        {formatRupiahSingkat(Number(listing.harga))}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                        <span>📍 {listing.kota}, {listing.provinsi}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {listing.user.nama}
                          {listing.user.suspended && (
                            <span className="ml-1 text-red-600 font-semibold">(Suspended)</span>
                          )}
                        </span>
                        <span>·</span>
                        <span>{formatTanggalSingkat(listing.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        href={`/rumah/${listing.slug}`}
                        target="_blank"
                        title="Lihat"
                        className="p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/dashboard/listing/${listing.id}/edit`}
                        title="Edit"
                        className="p-1.5 rounded-md hover:bg-warm-sand text-gray-500"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <AdminDeleteListingButton
                        listingId={listing.id}
                        listingTitle={listing.judul}
                        ownerName={listing.user.nama}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}