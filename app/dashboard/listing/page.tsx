import type { Metadata } from "next"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ListingTable } from "@/components/dashboard/ListingTable"
import { PlusCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Listing Saya",
}

export default async function ListingSayaPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) redirect("/auth/masuk")

  const listingsRaw = await db.listing.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      judul: true,
      slug: true,
      harga: true,
      kota: true,
      provinsi: true,
      foto: true,
      tipeIklan: true,
      status: true,
      createdAt: true,
      expiredAt: true,
    },
  })

  const listings = listingsRaw.map((l) => ({
    ...l,
    harga: Number(l.harga),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Listing Saya</h1>
          <p className="text-sm text-gray-600 mt-1">
            Kelola semua iklan properti kamu di sini.
          </p>
        </div>
        <Link
          href="/dashboard/listing/baru"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Pasang Iklan Baru</span>
          <span className="sm:hidden">Baru</span>
        </Link>
      </div>

      <ListingTable listings={listings} />
    </div>
  )
}