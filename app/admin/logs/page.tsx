import type { Metadata } from "next"
import { db } from "@/lib/db"
import { formatTanggal } from "@/lib/utils"
import {
  FileClock,
  Trash2,
  Ban,
  CheckCircle2,
  Edit,
  ShieldCheck,
  User,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Admin - Log Aktivitas",
}

const actionConfig: Record<
  string,
  { icon: any; label: string; color: string; bg: string }
> = {
  DELETE_LISTING: {
    icon: Trash2,
    label: "Hapus Listing",
    color: "text-red-600",
    bg: "bg-red-100",
  },
  DELETE_USER: {
    icon: Trash2,
    label: "Hapus User",
    color: "text-red-600",
    bg: "bg-red-100",
  },
  SUSPEND_USER: {
    icon: Ban,
    label: "Suspend User",
    color: "text-amber-600",
    bg: "bg-amber-100",
  },
  UNSUSPEND_USER: {
    icon: CheckCircle2,
    label: "Unsuspend User",
    color: "text-forest",
    bg: "bg-forest-light",
  },
  UPDATE_LISTING_STATUS: {
    icon: Edit,
    label: "Update Status Listing",
    color: "text-blue-600",
    bg: "bg-blue-100",
  },
  APPROVE_TRANSAKSI: {
    icon: ShieldCheck,
    label: "Approve Transaksi",
    color: "text-forest",
    bg: "bg-forest-light",
  },
  REJECT_TRANSAKSI: {
    icon: Ban,
    label: "Reject Transaksi",
    color: "text-red-600",
    bg: "bg-red-100",
  },
}

export default async function AdminLogsPage() {
  const logs = await db.adminLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      admin: {
        select: { nama: true, email: true },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FileClock className="w-6 h-6 text-forest" />
          <h1 className="text-2xl font-bold text-gray-900">Log Aktivitas Admin</h1>
        </div>
        <p className="text-sm text-gray-600">
          Riwayat semua aksi admin. Berguna untuk audit & akuntabilitas.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-lg border border-warm-border p-8 text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="font-bold text-gray-900 mb-1">Belum ada log</h3>
          <p className="text-sm text-gray-600">
            Aktivitas admin akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const config = actionConfig[log.action] || {
              icon: FileClock,
              label: log.action,
              color: "text-gray-600",
              bg: "bg-gray-100",
            }
            const Icon = config.icon
            let metadata: any = {}
            try {
              metadata = log.metadata ? JSON.parse(log.metadata) : {}
            } catch {}

            return (
              <div
                key={log.id}
                className="bg-white rounded-lg border border-warm-border p-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-4 h-4 ${config.color}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900 text-sm">
                        {config.label}
                      </span>
                      <span className="text-xs text-gray-500">
                        oleh <strong>{log.admin.nama}</strong>
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="mt-1.5 text-sm text-gray-700">
                      {log.targetType === "LISTING" && metadata.judul && (
                        <div>
                          Listing: <strong>&quot;{metadata.judul}&quot;</strong>
                          {metadata.userNama && (
                            <span className="text-gray-500">
                              {" "}(milik {metadata.userNama})
                            </span>
                          )}
                        </div>
                      )}
                      {log.targetType === "USER" && metadata.nama && (
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-gray-400" />
                          User: <strong>{metadata.nama}</strong>{" "}
                          <span className="text-gray-500">({metadata.email})</span>
                          {metadata.totalListing !== undefined && (
                            <span className="text-gray-500 ml-1">
                              — {metadata.totalListing} listing
                            </span>
                          )}
                        </div>
                      )}
                      {metadata.statusLama && metadata.statusBaru && (
                        <div className="text-xs text-gray-500 mt-0.5">
                          Status: {metadata.statusLama} → {metadata.statusBaru}
                        </div>
                      )}
                    </div>

                    {/* Reason */}
                    {log.reason && (
                      <div className="mt-2 p-2 rounded bg-warm-sand text-xs text-gray-700">
                        <span className="font-semibold">Alasan:</span> {log.reason}
                      </div>
                    )}

                    <div className="text-xs text-gray-400 mt-2">
                      {formatTanggal(log.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}