import type { Metadata } from "next"
import Link from "next/link"
import { db } from "@/lib/db"
import { formatRupiahSingkat } from "@/lib/formatRupiah"
import { formatTanggalSingkat } from "@/lib/utils"
import { STATUS_TRANSAKSI_LABEL } from "@/lib/transaksi"
import { Receipt, User, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Admin - Transaksi",
}

interface PageProps {
  searchParams: Promise<{ status?: string }>
}

export default async function AdminTransaksiPage({ searchParams }: PageProps) {
  const params = await searchParams
  const filterStatus = params.status || "PROSES"

  const where = filterStatus === "ALL" ? {} : { status: filterStatus }

  const [transaksi, counts] = await Promise.all([
    db.transaksi.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { nama: true, email: true },
        },
        listing: {
          select: { judul: true },
        },
      },
    }),
    db.transaksi.groupBy({
      by: ["status"],
      _count: true,
    }),
  ])

  const countMap: Record<string, number> = {}
  counts.forEach((c) => {
    countMap[c.status] = c._count
  })

  const tabs = [
    { key: "PROSES", label: "Perlu Verifikasi" },
    { key: "PENDING", label: "Menunggu Bayar" },
    { key: "SUKSES", label: "Sukses" },
    { key: "GAGAL", label: "Ditolak" },
    { key: "ALL", label: "Semua" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Receipt className="w-6 h-6 text-forest" />
          <h1 className="text-2xl font-bold text-gray-900">
            Kelola Transaksi
          </h1>
        </div>
        <p className="text-sm text-gray-600">
          Verifikasi pembayaran dari user dan upgrade listing mereka.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-warm-border">
        {tabs.map((tab) => {
          const isActive = filterStatus === tab.key
          const count = tab.key === "ALL" ? undefined : countMap[tab.key] || 0
          return (
            <Link
              key={tab.key}
              href={`/admin/transaksi?status=${tab.key}`}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-forest text-forest"
                  : "border-transparent text-gray-600 hover:text-forest"
              }`}
            >
              {tab.label}
              {count !== undefined && count > 0 && (
                <span
                  className={`ml-1.5 px-1.5 py-0.5 text-xs rounded-full ${
                    isActive
                      ? "bg-forest text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          )
        })}
      </div>

      {transaksi.length === 0 ? (
        <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
          <div className="text-4xl mb-3">✨</div>
          <h3 className="font-bold text-gray-900 mb-1">
            Tidak ada transaksi
          </h3>
          <p className="text-sm text-gray-600">
            Belum ada transaksi dengan status ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {transaksi.map((t) => {
            const status = STATUS_TRANSAKSI_LABEL[t.status]
            return (
              <Link
                key={t.id}
                href={`/dashboard/transaksi/${t.kode}`}
                className="block bg-white rounded-lg border border-warm-border p-4 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-semibold text-gray-500">
                        {t.kode}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-sm font-bold uppercase tracking-wider border ${status?.color}`}
                      >
                        {status?.label}
                      </span>
                    </div>
                    <div className="font-semibold text-sm text-gray-900 line-clamp-1">
                      {t.listing.judul}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {t.user.nama} ({t.user.email})
                      </span>
                      <span>·</span>
                      <span>{formatTanggalSingkat(t.createdAt)}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs text-gray-500 mb-0.5">
                      Paket {t.paketDipilih}
                    </div>
                    <div className="font-bold text-forest">
                      {formatRupiahSingkat(Number(t.nominal))}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 group-hover:text-forest flex items-center justify-end gap-1">
                      Verifikasi
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}