import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ArrowLeft } from "lucide-react"
import { TransaksiDetail } from "@/components/dashboard/TransaksiDetail"

export const metadata: Metadata = {
  title: "Detail Transaksi",
}

interface PageProps {
  params: Promise<{ kode: string }>
}

export default async function TransaksiDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const { kode } = await params

  const transaksi = await db.transaksi.findUnique({
    where: { kode },
    include: {
      listing: {
        select: {
          id: true,
          judul: true,
          slug: true,
          foto: true,
          kota: true,
          provinsi: true,
        },
      },
    },
  })

  if (!transaksi) notFound()

  const isOwner = transaksi.userId === session.user.id
  const isAdmin = session.user.role === "ADMIN"

  if (!isOwner && !isAdmin) redirect("/dashboard/transaksi")

  const data = {
    ...transaksi,
    nominal: Number(transaksi.nominal),
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={isAdmin && !isOwner ? "/admin/transaksi" : "/dashboard/transaksi"}
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Link>
      </div>

      <TransaksiDetail transaksi={data} />
    </div>
  )
}