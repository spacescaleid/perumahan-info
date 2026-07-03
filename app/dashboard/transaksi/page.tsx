import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { formatRupiahSingkat } from "@/lib/formatRupiah"
import { formatTanggalSingkat } from "@/lib/utils"
import { STATUS_TRANSAKSI_LABEL } from "@/lib/transaksi"
import { ArrowRight, Receipt } from "lucide-react"

export const metadata: Metadata = {
  title: "Transaksi Saya",
}

export default async function TransaksiPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const transaksi = await db.transaksi.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        select: {
          id: true,
          judul: true,
        },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Receipt className="w-6 h-6 text-forest" />
          <h1 className="text-2xl font-bold text-gray-900">
            Transaksi Saya
          </h1>
        </div>
        <p className="text-sm text-gray-600">
          Riwayat semua transaksi upgrade paket iklan kamu.
        </p>
      </div>

      {transaksi.length === 0 ? (
        <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
          <div className="text-4xl mb-3">🧾</div>
          <h3 className="font-bold text-gray-900 mb-1">
            Belum ada transaksi
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Upgrade listing kamu ke paket premium untuk tampil lebih atas.
          </p>
          <Link
            href="/dashboard/listing"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm"
          >
            Lihat Listing Saya
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {transaksi.map((t) => {
            const status = STATUS_TRANSAKSI_LABEL[t.status] || STATUS_TRANSAKSI_LABEL.PENDING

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
                        className={`text-[10px] px-2 py-0.5 rounded-sm font-bold uppercase tracking-wider border ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <div className="font-semibold text-sm text-gray-900 line-clamp-1">
                      {t.listing.judul}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      Paket {t.paketDipilih} · {formatTanggalSingkat(t.createdAt)}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-bold text-forest">
                      {formatRupiahSingkat(Number(t.nominal))}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 group-hover:text-forest flex items-center justify-end gap-1">
                      Detail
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