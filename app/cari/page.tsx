import { Suspense } from "react"
import type { Metadata } from "next"
import { SearchBar } from "@/components/search/SearchBar"
import { SearchFilter } from "@/components/search/SearchFilter"
import { FilterChip } from "@/components/search/FilterChip"
import { ListingGrid } from "@/components/listing/ListingGrid"
import { Pagination } from "@/components/ui-custom/Pagination"
import { formatRupiahSingkat } from "@/lib/formatRupiah"
import { db } from "@/lib/db"
import { parseFoto } from "@/lib/utils"
import type { ListingCardData, TipeIklan, TipeTransaksi, TipeProperti } from "@/types"
import type { ListingCardData, TipeIklan, TipeTransaksi, TipeProperti, StatusListing } from "@/types"

export const metadata: Metadata = {
  title: "Cari Rumah",
  description: "Cari rumah, apartemen, ruko, dan tanah di seluruh Indonesia.",
}

const PER_PAGE = 12

const TIPE_PROPERTI_LABEL: Record<string, string> = {
  RUMAH: "Rumah",
  APARTEMEN: "Apartemen",
  RUKO: "Ruko",
  TANAH: "Tanah",
}

const TIPE_TRANSAKSI_LABEL: Record<string, string> = {
  DIJUAL: "Dijual",
  DISEWA: "Disewa",
}

interface PageProps {
  searchParams: Promise<{
    lokasi?: string
    tipeProperti?: string
    tipeTransaksi?: string
    hargaMin?: string
    hargaMax?: string
    kamarTidur?: string
    tipeIklan?: string
    sort?: string
    page?: string
  }>
}

export default async function CariPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parseInt(params.page || "1", 10)

  const where: any = { status: { in: ["AKTIF", "TERJUAL"] } }

  if (params.lokasi) {
    where.OR = [
      { kota: { contains: params.lokasi } },
      { provinsi: { contains: params.lokasi } },
    ]
  }
  if (params.tipeProperti) where.tipeProperti = params.tipeProperti
  if (params.tipeTransaksi) where.tipeTransaksi = params.tipeTransaksi
  if (params.tipeIklan) where.tipeIklan = params.tipeIklan
  if (params.hargaMin) where.harga = { gte: BigInt(params.hargaMin) }
  if (params.hargaMax) {
    where.harga = { ...(where.harga || {}), lte: BigInt(params.hargaMax) }
  }
  if (params.kamarTidur) {
    const k = parseInt(params.kamarTidur)
    if (k === 4) where.kamarTidur = { gte: 4 }
    else where.kamarTidur = k
  }

  const [totalCount, listings] = await Promise.all([
    db.listing.count({ where }),
    db.listing.findMany({
      where,
      orderBy: [
        { tipeIklan: "asc" },
        { createdAt: "desc" },
      ],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ])

  const totalPages = Math.ceil(totalCount / PER_PAGE)

  const hasil: (ListingCardData & { whatsapp?: string })[] = listings.map(
    (l) => ({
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
      createdAt: l.createdAt,
      status: l.status as StatusListing,
    })
  )

  const chips: { label: string; removeHref: string }[] = []
  const buildRemoveHref = (removeKey: string) => {
    const p = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (k !== removeKey && k !== "page" && v) p.set(k, v as string)
    })
    return `/cari${p.toString() ? "?" + p.toString() : ""}`
  }

  if (params.lokasi) {
    chips.push({
      label: `📍 ${params.lokasi}`,
      removeHref: buildRemoveHref("lokasi"),
    })
  }
  if (params.tipeTransaksi) {
    chips.push({
      label: TIPE_TRANSAKSI_LABEL[params.tipeTransaksi] || params.tipeTransaksi,
      removeHref: buildRemoveHref("tipeTransaksi"),
    })
  }
  if (params.tipeProperti) {
    chips.push({
      label: TIPE_PROPERTI_LABEL[params.tipeProperti] || params.tipeProperti,
      removeHref: buildRemoveHref("tipeProperti"),
    })
  }
  if (params.hargaMin) {
    chips.push({
      label: `Min ${formatRupiahSingkat(parseInt(params.hargaMin))}`,
      removeHref: buildRemoveHref("hargaMin"),
    })
  }
  if (params.hargaMax) {
    chips.push({
      label: `Max ${formatRupiahSingkat(parseInt(params.hargaMax))}`,
      removeHref: buildRemoveHref("hargaMax"),
    })
  }
  if (params.kamarTidur) {
    chips.push({
      label: `${params.kamarTidur}${
        params.kamarTidur === "4" ? "+" : ""
      } K. Tidur`,
      removeHref: buildRemoveHref("kamarTidur"),
    })
  }

  const paginationParams = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (k !== "page" && v) paginationParams.set(k, v as string)
  })
  const baseUrl = `/cari${
    paginationParams.toString() ? "?" + paginationParams.toString() : ""
  }`

  return (
    <main className="min-h-screen bg-warm-bg">
      <div className="bg-white border-b border-warm-border">
        <div className="container-main py-4">
          <Suspense fallback={<div className="h-11" />}>
            <SearchBar variant="compact" defaultValue={params.lokasi || ""} />
          </Suspense>
        </div>
      </div>

      <div className="container-main py-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex-1">
            <h1 className="text-lg md:text-xl font-bold text-gray-900">
              {totalCount > 0
                ? `${totalCount} listing ditemukan`
                : "Tidak ada hasil"}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {params.lokasi
                ? `Di ${params.lokasi}`
                : "Menampilkan semua lokasi"}
              {totalPages > 1 && ` · Halaman ${page} dari ${totalPages}`}
            </p>
          </div>
          <Suspense fallback={<div className="h-11 w-24" />}>
            <SearchFilter />
          </Suspense>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="text-xs text-gray-500 font-medium">Filter:</span>
            {chips.map((chip, idx) => (
              <FilterChip
                key={idx}
                label={chip.label}
                removeHref={chip.removeHref}
              />
            ))}
          </div>
        )}

        <ListingGrid
          listings={hasil}
          variant="default"
          columns={4}
          emptyTitle="Belum ada listing yang cocok"
          emptyDescription="Coba ubah filter pencarian atau cari di lokasi lain. Atau, kamu bisa pasang iklan sendiri untuk properti yang mau dijual."
        />

        {totalPages > 1 && (
          <div className="mt-10">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              baseUrl={baseUrl}
            />
          </div>
        )}
      </div>
    </main>
  )
}