import type { Metadata } from "next"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { StatsCard } from "@/components/dashboard/StatsCard"
import { Home, Star, Sparkles, PlusCircle, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect("/auth/masuk")
  }

  // Ambil data user + listing counts
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      listings: {
        select: {
          id: true,
          tipeIklan: true,
          status: true,
        },
      },
    },
  })

  if (!user) redirect("/auth/masuk")

  const listingsAktif = user.listings.filter((l) => l.status === "AKTIF")
  const totalPremium = listingsAktif.filter((l) => l.tipeIklan === "PREMIUM").length
  const totalMenengah = listingsAktif.filter((l) => l.tipeIklan === "MENENGAH").length
  const totalGratis = listingsAktif.filter((l) => l.tipeIklan === "GRATIS").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Halo, {user.nama.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Ini ringkasan aktivitas listing kamu.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard
          icon={Home}
          label="Total Listing Aktif"
          value={listingsAktif.length}
          color="forest"
        />
        <StatsCard
          icon={Star}
          label="Premium"
          value={totalPremium}
          color="premium"
          hint="Tampil di banner atas"
        />
        <StatsCard
          icon={Sparkles}
          label="Unggulan"
          value={totalMenengah}
          color="menengah"
          hint="Tampil di section unggulan"
        />
        <StatsCard
          icon={Home}
          label="Gratis"
          value={totalGratis}
          color="default"
          hint="Listing standar"
        />
      </div>

      {/* CTA Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pasang iklan baru */}
        <Link
          href="/dashboard/listing/baru"
          className="group bg-forest hover:bg-forest-dark text-white rounded-lg p-5 transition-colors relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-1">Pasang Iklan Baru</h3>
            <p className="text-sm text-white/80 mb-3">
              Publikasikan properti kamu, biar ribuan pembeli melihatnya.
            </p>
            <div className="inline-flex items-center gap-1 text-sm font-semibold group-hover:gap-2 transition-all">
              Mulai sekarang
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>

        {/* Upgrade ke premium */}
        <Link
          href="/dashboard/paket"
          className="group bg-white border border-premium-border rounded-lg p-5 hover:shadow-md transition-all relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-premium-bg rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-premium-bg flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-premium-border" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              Upgrade ke Premium
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              Tampil paling atas + tombol WhatsApp langsung di kartu.
            </p>
            <div className="inline-flex items-center gap-1 text-sm font-semibold text-premium-text group-hover:gap-2 transition-all">
              Lihat paket
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      </div>

      {/* Info tambahan */}
      {listingsAktif.length === 0 && (
        <div className="bg-white border border-warm-border rounded-lg p-6 text-center">
          <div className="text-4xl mb-3">🏡</div>
          <h3 className="font-bold text-gray-900 mb-1">
            Kamu belum punya listing aktif
          </h3>
          <p className="text-sm text-gray-600 mb-4 max-w-md mx-auto">
            Pasang iklan pertama kamu sekarang. Gratis, tanpa komisi, dan pembeli bisa langsung menghubungi kamu via WhatsApp.
          </p>
          <Link
            href="/dashboard/listing/baru"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Pasang Iklan Sekarang
          </Link>
        </div>
      )}
    </div>
  )
}