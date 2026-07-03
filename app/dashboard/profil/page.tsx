import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ProfilForm } from "@/components/forms/ProfilForm"
import { GantiPasswordForm } from "@/components/forms/GantiPasswordForm"
import { DeleteAccountForm } from "@/components/forms/DeleteAccountForm"
import { User, Lock, Calendar, Mail, Trash2 } from "lucide-react"
import { formatTanggal } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Profil Saya",
}

export default async function ProfilPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      nama: true,
      email: true,
      whatsapp: true,
      createdAt: true,
      listings: {
        select: { id: true, status: true },
      },
    },
  })

  if (!user) redirect("/auth/masuk")

  const listingAktif = user.listings.filter((l) => l.status === "AKTIF").length
  const totalListing = user.listings.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profil Saya</h1>
        <p className="text-sm text-gray-600 mt-1">
          Kelola informasi akun dan keamanan kamu.
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-4">
        {/* User Card */}
        <div className="bg-white rounded-lg border border-warm-border p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full bg-forest-light flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-forest" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-lg text-gray-900 truncate">
                {user.nama}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                <span className="truncate">{user.email}</span>
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-warm-border flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            <span>Bergabung sejak {formatTanggal(user.createdAt)}</span>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-lg border border-warm-border p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
            Aktivitas
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-2xl font-bold text-forest">
                {listingAktif}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                Listing Aktif
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {totalListing}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                Total Listing
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section: Edit Profil */}
      <div className="bg-white rounded-lg border border-warm-border p-5 md:p-6">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-5 h-5 text-forest" />
          <h2 className="text-lg font-bold text-gray-900">
            Informasi Pribadi
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          Perbarui nama dan nomor WhatsApp kamu.
        </p>

        <ProfilForm
          initialData={{
            nama: user.nama,
            email: user.email,
            whatsapp: user.whatsapp,
          }}
        />
      </div>

      {/* Section: Ganti Password */}
      <div className="bg-white rounded-lg border border-warm-border p-5 md:p-6">
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-5 h-5 text-forest" />
          <h2 className="text-lg font-bold text-gray-900">
            Keamanan Akun
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          Ubah password untuk menjaga keamanan akun kamu.
        </p>

        <GantiPasswordForm />
      </div>

      {/* Section: Danger Zone */}
      <div className="bg-white rounded-lg border-2 border-red-200 p-5 md:p-6">
        <div className="flex items-center gap-2 mb-1">
          <Trash2 className="w-5 h-5 text-red-600" />
          <h2 className="text-lg font-bold text-red-700">
            Zona Berbahaya
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          Hapus akun secara permanen. Aksi ini tidak bisa dibatalkan.
        </p>

        <DeleteAccountForm totalListing={totalListing} />
      </div>
    </div>
  )
}