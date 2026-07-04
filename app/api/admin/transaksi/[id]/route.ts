import { NextRequest } from "next/server"
import { getAdminSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"
import { DAFTAR_PAKET } from "@/config/paket"
import { getExpiredAt } from "@/lib/utils"

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getAdminSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params
    const body = await request.json()
    const { action, reason } = body

    if (!["approve", "reject"].includes(action)) {
      return apiError("Action tidak valid")
    }

    const transaksi = await db.transaksi.findUnique({
      where: { id },
      include: { listing: true },
    })

    if (!transaksi) return apiError("Transaksi tidak ditemukan", 404)

    if (transaksi.status !== "PROSES") {
      return apiError("Transaksi tidak dalam status PROSES. Tidak bisa diubah.")
    }

    if (action === "approve") {
      const paket = DAFTAR_PAKET.find((p) => p.id === transaksi.paketDipilih)
      if (!paket) return apiError("Paket tidak valid")

      await db.$transaction([
        db.transaksi.update({
          where: { id },
          data: {
            status: "SUKSES",
            approvedAt: new Date(),
            approvedBy: user.id,
          },
        }),
        db.listing.update({
          where: { id: transaksi.listingId },
          data: {
            tipeIklan: transaksi.paketDipilih,
            expiredAt: getExpiredAt(paket.durasiHari),
            status: "AKTIF",
          },
        }),
        db.adminLog.create({
          data: {
            adminId: user.id,
            action: "APPROVE_TRANSAKSI",
            targetType: "TRANSAKSI",
            targetId: id,
            metadata: JSON.stringify({
              kode: transaksi.kode,
              paket: paket.nama,
              nominal: Number(transaksi.nominal),
            }),
          },
        }),
      ])

      return apiSuccess(
        null,
        `Transaksi ${transaksi.kode} disetujui. Listing sudah di-upgrade ke ${paket.nama}.`
      )
    } else {
      if (!reason || reason.trim().length < 5) {
        return apiError("Alasan penolakan wajib diisi (min 5 karakter)")
      }

      await db.$transaction([
        db.transaksi.update({
          where: { id },
          data: {
            status: "GAGAL",
            rejectedAt: new Date(),
            rejectedReason: reason.trim(),
          },
        }),
        db.adminLog.create({
          data: {
            adminId: user.id,
            action: "REJECT_TRANSAKSI",
            targetType: "TRANSAKSI",
            targetId: id,
            reason: reason.trim(),
            metadata: JSON.stringify({ kode: transaksi.kode }),
          },
        }),
      ])

      return apiSuccess(null, `Transaksi ${transaksi.kode} ditolak.`)
    }
  } catch (error) {
    console.error("Admin approve error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}