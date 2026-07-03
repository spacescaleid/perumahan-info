import { redirect } from "next/navigation"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import {
  Shield,
  Receipt,
  Home,
  Users,
  ListChecks,
  FileClock,
} from "lucide-react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) redirect("/auth/masuk")
  if (session.user.role !== "ADMIN") redirect("/dashboard")

  return (
    <div className="min-h-screen bg-warm-bg">
      <div className="bg-red-600 text-white text-center py-1.5 text-xs font-semibold">
        <Shield className="w-3.5 h-3.5 inline mr-1" />
        MODE ADMIN — Akses terbatas untuk administrator
      </div>

      <div className="container-main py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          <aside className="lg:sticky lg:top-24">
            <nav className="bg-white rounded-lg border border-warm-border p-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-3 py-2">
                Admin Panel
              </div>
              <ul className="space-y-0.5">
                <li>
                  <Link
                    href="/admin/transaksi"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand"
                  >
                    <Receipt className="w-4 h-4" />
                    Transaksi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/listings"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand"
                  >
                    <ListChecks className="w-4 h-4" />
                    Semua Listing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/users"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand"
                  >
                    <Users className="w-4 h-4" />
                    Kelola User
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/logs"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand"
                  >
                    <FileClock className="w-4 h-4" />
                    Log Aktivitas
                  </Link>
                </li>
                <li className="pt-2 mt-2 border-t border-warm-border">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-warm-sand"
                  >
                    <Home className="w-4 h-4" />
                    Kembali ke User
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  )
}