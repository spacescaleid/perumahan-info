import type { Metadata } from "next"
import Link from "next/link"
import { db } from "@/lib/db"
import { formatTanggalSingkat } from "@/lib/utils"
import { AdminUserActions } from "@/components/admin/AdminUserActions"
import { Users, User, Mail, Phone, Shield, Ban } from "lucide-react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Admin - Kelola User",
}

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions)
  const params = await searchParams

  const where: any = {}
  if (params.q) {
    where.OR = [
      { nama: { contains: params.q } },
      { email: { contains: params.q } },
      { whatsapp: { contains: params.q } },
    ]
  }
  if (params.status === "SUSPENDED") where.suspended = true
  if (params.status === "ACTIVE") where.suspended = false
  if (params.status === "ADMIN") where.role = "ADMIN"

  const [users, totalAll, suspendedCount, adminCount] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        _count: {
          select: {
            listings: true,
            transaksi: true,
          },
        },
      },
    }),
    db.user.count(),
    db.user.count({ where: { suspended: true } }),
    db.user.count({ where: { role: "ADMIN" } }),
  ])

  const tabs = [
    { key: "ALL", label: "Semua", count: totalAll },
    { key: "ACTIVE", label: "Aktif", count: totalAll - suspendedCount },
    { key: "SUSPENDED", label: "Suspended", count: suspendedCount },
    { key: "ADMIN", label: "Admin", count: adminCount },
  ]

  const currentStatus = params.status || "ALL"

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-6 h-6 text-forest" />
          <h1 className="text-2xl font-bold text-gray-900">
            Kelola User
          </h1>
        </div>
        <p className="text-sm text-gray-600">
          Lihat semua user, suspend, atau hapus akun yang melanggar.
        </p>
      </div>

      {/* Search */}
      <form className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={params.q || ""}
          placeholder="Cari nama, email, atau nomor WA..."
          className="flex-1 px-3 py-2 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
        />
        {params.status && (
          <input type="hidden" name="status" value={params.status} />
        )}
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white text-sm font-semibold"
        >
          Cari
        </button>
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-warm-border">
        {tabs.map((tab) => {
          const isActive = currentStatus === tab.key
          const query = new URLSearchParams()
          if (tab.key !== "ALL") query.set("status", tab.key)
          if (params.q) query.set("q", params.q)

          return (
            <Link
              key={tab.key}
              href={`/admin/users${query.toString() ? `?${query}` : ""}`}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-forest text-forest"
                  : "border-transparent text-gray-600 hover:text-forest"
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 px-1.5 py-0.5 text-xs rounded-full ${
                  isActive
                    ? "bg-forest text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {tab.count}
              </span>
            </Link>
          )
        })}
      </div>

      {/* List */}
      {users.length === 0 ? (
        <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
          <div className="text-4xl mb-3">👥</div>
          <h3 className="font-bold text-gray-900 mb-1">Tidak ada user</h3>
          <p className="text-sm text-gray-600">Tidak ada user yang cocok.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-warm-border overflow-hidden">
          <div className="divide-y divide-warm-border">
            {users.map((user) => {
              const isCurrentUser = user.id === session?.user?.id
              const isAdmin = user.role === "ADMIN"

              return (
                <div
                  key={user.id}
                  className={`p-4 hover:bg-warm-sand/30 transition-colors ${
                    user.suspended ? "bg-red-50/50" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                        isAdmin
                          ? "bg-red-100"
                          : user.suspended
                          ? "bg-gray-200"
                          : "bg-forest-light"
                      }`}
                    >
                      {isAdmin ? (
                        <Shield className="w-5 h-5 text-red-600" />
                      ) : user.suspended ? (
                        <Ban className="w-5 h-5 text-gray-500" />
                      ) : (
                        <User className="w-5 h-5 text-forest" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="font-semibold text-gray-900">
                          {user.nama}
                        </div>
                        {isCurrentUser && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-700 font-semibold">
                            Kamu
                          </span>
                        )}
                        {isAdmin && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-red-100 text-red-700 font-semibold uppercase tracking-wider">
                            Admin
                          </span>
                        )}
                        {user.suspended && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-red-600 text-white font-semibold uppercase tracking-wider">
                            Suspended
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {user.whatsapp}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-1.5 text-xs">
                        <span className="text-gray-500">
                          <strong className="text-gray-900">{user._count.listings}</strong> listing
                        </span>
                        <span className="text-gray-500">·</span>
                        <span className="text-gray-500">
                          <strong className="text-gray-900">{user._count.transaksi}</strong> transaksi
                        </span>
                        <span className="text-gray-500">·</span>
                        <span className="text-gray-500">
                          Bergabung {formatTanggalSingkat(user.createdAt)}
                        </span>
                      </div>

                      {user.suspended && user.suspendedReason && (
                        <div className="mt-2 p-2 rounded-md bg-red-100 text-xs text-red-800">
                          <strong>Alasan suspend:</strong> {user.suspendedReason}
                        </div>
                      )}
                    </div>

                    {!isCurrentUser && !isAdmin && (
                      <AdminUserActions
                        userId={user.id}
                        userName={user.nama}
                        userEmail={user.email}
                        isSuspended={user.suspended}
                        totalListing={user._count.listings}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}