import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ListingDetail } from "@/components/listing/ListingDetail"
import { db } from "@/lib/db"
import { parseFoto } from "@/lib/utils"
import { formatRupiah } from "@/lib/formatRupiah"
import type { Listing, TipeIklan, TipeTransaksi, TipeProperti, Kondisi, StatusListing } from "@/types"

interface PageProps {
  params: Promise<{ id: string }>
}

async function getListing(id: string): Promise<Listing | null> {
  const listing = await db.listing.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      status: "AKTIF",
    },
    include: {
      user: {
        select: {
          id: true,
          nama: true,
          email: true,
          whatsapp: true,
          createdAt: true,
        },
      },
    },
  })

  if (!listing) return null

  return {
    ...listing,
    harga: Number(listing.harga),
    foto: parseFoto(listing.foto),
    tipeIklan: listing.tipeIklan as TipeIklan,
    tipeTransaksi: listing.tipeTransaksi as TipeTransaksi,
    tipeProperti: listing.tipeProperti as TipeProperti,
    kondisi: listing.kondisi as Kondisi | null,
    status: listing.status as StatusListing,
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)

  if (!listing) {
    return { title: "Listing tidak ditemukan" }
  }

  const hargaText = formatRupiah(listing.harga)

  return {
    title: `${listing.judul} - ${hargaText}`,
    description: listing.deskripsi.slice(0, 160),
    openGraph: {
      title: listing.judul,
      description: `${hargaText} - ${listing.kota}, ${listing.provinsi}`,
      images: listing.foto[0] ? [listing.foto[0]] : [],
    },
  }
}

export default async function DetailRumahPage({ params }: PageProps) {
  const { id } = await params
  const listing = await getListing(id)

  if (!listing) notFound()

  return <ListingDetail listing={listing} />
}