import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ListingGrid } from "@/components/listing/ListingGrid"
import { parseFoto } from "@/lib/utils"
import { Heart, Search } from "lucide-react"
import type {
  ListingCardData,
  TipeIklan,
  TipeTransaksi,
  TipeProperti,
  StatusListing,
} from "@/types"

export const metadata: Metadata = {
  title: "Listing Tersimpan",
}

export default async function TersimpanPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const bookmarks = await db.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      listing: true,
    },
  })

  const listings: ListingCardData[] = bookmarks
    .filter((b) => b.listing.status !== "NONAKTIF")
    .map((b) => ({
      id: b.listing.id,
      judul: b.listing.judul,
      slug: b.listing.slug,
      harga: Number(b.listing.harga),
      kota: b.listing.kota,
      provinsi: b.listing.provinsi,
      luasTanah: b.listing.luasTanah,
      luasBangunan: b.listing.luasBangunan,
      kamarTidur: b.listing.kamarTidur,
      kamarMandi: b.listing.kamarMandi,
      garasi: b.listing.garasi,
      foto: parseFoto(b.listing.foto),
      tipeIklan: b.listing.tipeIklan as TipeIklan,
      tipeTransaksi: b.listing.tipeTransaksi as TipeTransaksi,
      tipeProperti: b.listing.tipeProperti as TipeProperti,
      status: b.listing.status as StatusListing,
      createdAt: b.listing.createdAt,
    }))

  const totalTerjual = listings.filter((l) => l.status === "TERJUAL").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Heart className="w-6 h-6 text-red-500 fill-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">
              Listing Tersimpan
            </h1>
          </div>
          <p className="text-sm text-gray-600">
            {listings.length > 0
              ? `Ada ${listings.length} listing yang kamu simpan${totalTerjual > 0 ? ` (${totalTerjual} sudah terjual)` : ""}`
              : "Belum ada listing yang kamu simpan"}
          </p>
        </div>
        <Link
          href="/cari"
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-warm-border hover:bg-warm-sand text-sm font-medium text-gray-700"
        >
          <Search className="w-4 h-4" />
          Cari Rumah
        </Link>
      </div>

      {/* Grid */}
      <ListingGrid
        listings={listings}
        variant="default"
        columns={3}
        emptyTitle="Belum ada listing tersimpan"
        emptyDescription="Klik ikon hati di card listing yang kamu suka untuk menyimpannya. Kamu bisa buka kembali di sini kapan saja."
        emptyActionLabel="Mulai Cari Rumah"
        emptyActionHref="/cari"
      />
    </div>
  )
}