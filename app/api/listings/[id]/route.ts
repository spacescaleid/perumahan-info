import { NextRequest } from "next/server"
import { getAdminSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getAdminSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params
    const body = await request.json().catch(() => ({}))
    const { reason } = body

    if (!reason || reason.trim().length < 5) {
      return apiError("Alasan penghapusan wajib diisi (min 5 karakter)")
    }

    const listing = await db.listing.findUnique({
      where: { id },
      include: { user: { select: { nama: true, email: true } } },
    })

    if (!listing) return apiError("Listing tidak ditemukan", 404)

    await db.adminLog.create({
      data: {
        adminId: user.id,
        action: "DELETE_LISTING",
        targetType: "LISTING",
        targetId: listing.id,
        reason: reason.trim(),
        metadata: JSON.stringify({
          judul: listing.judul,
          userId: listing.userId,
          userNama: listing.user.nama,
          userEmail: listing.user.email,
          tipeIklan: listing.tipeIklan,
        }),
      },
    })

    await db.listing.delete({ where: { id } })

    return apiSuccess(null, "Listing berhasil dihapus oleh admin")
  } catch (error) {
    console.error("Admin delete listing error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getAdminSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params
    const body = await request.json()
    const { status: newStatus, reason } = body

    if (!["AKTIF", "NONAKTIF", "TERJUAL"].includes(newStatus)) {
      return apiError("Status tidak valid")
    }

    const listing = await db.listing.findUnique({ where: { id } })
    if (!listing) return apiError("Listing tidak ditemukan", 404)

    await db.$transaction([
      db.listing.update({
        where: { id },
        data: { status: newStatus },
      }),
      db.adminLog.create({
        data: {
          adminId: user.id,
          action: "UPDATE_LISTING_STATUS",
          targetType: "LISTING",
          targetId: id,
          reason: reason || null,
          metadata: JSON.stringify({
            judul: listing.judul,
            statusLama: listing.status,
            statusBaru: newStatus,
          }),
        },
      }),
    ])

    return apiSuccess(null, `Status listing diubah menjadi ${newStatus}`)
  } catch (error) {
    console.error("Admin update listing error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}