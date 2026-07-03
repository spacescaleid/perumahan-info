import { HeroSearch } from "@/components/sections/HeroSearch"
import { SectionKeunggulan } from "@/components/sections/SectionKeunggulan"
import { SectionCTAPenjual } from "@/components/sections/SectionCTAPenjual"
import { ListingGrid } from "@/components/listing/ListingGrid"
import { Star, Sparkles, Home as HomeIcon, ArrowRight } from "lucide-react"
import Link from "next/link"
import { db } from "@/lib/db"
import { parseFoto } from "@/lib/utils"
import type { ListingCardData, TipeIklan, TipeTransaksi, TipeProperti } from "@/types"
import type { ListingCardData, TipeIklan, TipeTransaksi, TipeProperti, StatusListing } from "@/types"

export const revalidate = 60

async function getListings() {
  const [premium, menengah, gratis] = await Promise.all([
    db.listing.findMany({
      where: { status: "AKTIF", tipeIklan: "PREMIUM" },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        user: { select: { whatsapp: true } },
      },
    }),
    db.listing.findMany({
      where: { status: "AKTIF", tipeIklan: "MENENGAH" },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.listing.findMany({
      where: { status: "AKTIF", tipeIklan: "GRATIS" },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ])

  const mapListing = (l: any): ListingCardData & { whatsapp?: string } => ({
    id: l.id,
    judul: l.judul,
    slug: l.slug,
    harga: Number(l.harga),
    kota: l.kota,
    provinsi: l.provinsi,
    luasTanah: l.luasTanah,
    luasBangunan: l.luasBangunan,
    kamarTidur: l.kamarTidur,
    kamarMandi: l.kamarMandi,
    garasi: l.garasi,
    foto: parseFoto(l.foto),
    tipeIklan: l.tipeIklan as TipeIklan,
    tipeTransaksi: l.tipeTransaksi as TipeTransaksi,
    tipeProperti: l.tipeProperti as TipeProperti,
    status: l.status as StatusListing,
    createdAt: l.createdAt,
    whatsapp: l.user?.whatsapp,
  })

  return {
    premium: premium.map(mapListing),
    menengah: menengah.map(mapListing),
    gratis: gratis.map(mapListing),
  }
}

interface SectionHeaderProps {
  icon: React.ReactNode
  color: string
  judul: string
  deskripsi?: string
  linkHref?: string
  linkLabel?: string
}

function SectionHeader({
  icon,
  color,
  judul,
  deskripsi,
  linkHref,
  linkLabel,
}: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between mb-5 gap-3">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: color }}
          >
            {icon}
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">
            {judul}
          </h2>
        </div>
        {deskripsi && (
          <p className="text-sm text-gray-500 ml-8">{deskripsi}</p>
        )}
      </div>
      {linkHref && linkLabel && (
        <Link
          href={linkHref}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-forest hover:text-forest-dark shrink-0"
        >
          {linkLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  )
}

export default async function HomePage() {
  const { premium, menengah, gratis } = await getListings()

  return (
    <main>
      <HeroSearch />

      {premium.length > 0 && (
        <section className="section-padding bg-warm-bg">
          <div className="container-main">
            <SectionHeader
              icon={
                <Star className="w-3.5 h-3.5 text-white" fill="currentColor" />
              }
              color="#D4A853"
              judul="Listing Premium"
              deskripsi="Pilihan terbaik dari agen dan developer terpercaya"
              linkHref="/cari?tipeIklan=PREMIUM"
              linkLabel="Lihat Semua"
            />
            <ListingGrid listings={premium} variant="premium" />
          </div>
        </section>
      )}

      {menengah.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-main">
            <SectionHeader
              icon={<Sparkles className="w-3.5 h-3.5 text-white" />}
              color="#7BA7CC"
              judul="Listing Unggulan"
              deskripsi="Properti pilihan dengan harga bersaing"
              linkHref="/cari?tipeIklan=MENENGAH"
              linkLabel="Lihat Semua"
            />
            <ListingGrid listings={menengah} variant="medium" />
          </div>
        </section>
      )}

      <section className="section-padding bg-warm-bg">
        <div className="container-main">
          <SectionHeader
            icon={<HomeIcon className="w-3.5 h-3.5 text-white" />}
            color="#2D6A4F"
            judul="Listing Terbaru"
            deskripsi="Rumah dan properti baru dipasang oleh pemiliknya langsung"
            linkHref="/cari"
            linkLabel="Lihat Semua"
          />
          <ListingGrid
            listings={gratis}
            variant="default"
            columns={4}
            emptyTitle="Belum ada listing"
            emptyDescription="Jadilah yang pertama pasang iklan di perumahan.info!"
          />
          {gratis.length > 0 && (
            <div className="mt-6 text-center sm:hidden">
              <Link
                href="/cari"
                className="inline-flex items-center gap-1 text-sm font-medium text-forest"
              >
                Lihat Semua Listing
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <SectionKeunggulan />
      <SectionCTAPenjual />
    </main>
  )
}