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

    if (id === user.id) {
      return apiError("Kamu tidak bisa hapus akun sendiri. Gunakan halaman profil.")
    }

    const body = await request.json().catch(() => ({}))
    const { reason } = body

    if (!reason || reason.trim().length < 5) {
      return apiError("Alasan penghapusan wajib diisi (min 5 karakter)")
    }

    const targetUser = await db.user.findUnique({
      where: { id },
      include: {
        _count: { select: { listings: true, transaksi: true } },
      },
    })

    if (!targetUser) return apiError("User tidak ditemukan", 404)

    if (targetUser.role === "ADMIN") {
      return apiError("Tidak bisa menghapus akun admin lain", 403)
    }

    await db.adminLog.create({
      data: {
        adminId: user.id,
        action: "DELETE_USER",
        targetType: "USER",
        targetId: targetUser.id,
        reason: reason.trim(),
        metadata: JSON.stringify({
          nama: targetUser.nama,
          email: targetUser.email,
          whatsapp: targetUser.whatsapp,
          totalListing: targetUser._count.listings,
          totalTransaksi: targetUser._count.transaksi,
        }),
      },
    })

    await db.user.delete({ where: { id } })

    return apiSuccess(
      null,
      `User ${targetUser.nama} beserta ${targetUser._count.listings} listing berhasil dihapus`
    )
  } catch (error) {
    console.error("Admin delete user error:", error)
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
    const { action, reason } = body

    if (!["suspend", "unsuspend"].includes(action)) {
      return apiError("Action tidak valid")
    }

    if (id === user.id) {
      return apiError("Tidak bisa suspend akun sendiri")
    }

    const targetUser = await db.user.findUnique({ where: { id } })
    if (!targetUser) return apiError("User tidak ditemukan", 404)

    if (targetUser.role === "ADMIN") {
      return apiError("Tidak bisa suspend admin lain", 403)
    }

    if (action === "suspend") {
      if (!reason || reason.trim().length < 5) {
        return apiError("Alasan suspend wajib diisi")
      }

      await db.$transaction([
        db.user.update({
          where: { id },
          data: { suspended: true, suspendedReason: reason.trim() },
        }),
        db.listing.updateMany({
          where: { userId: id, status: "AKTIF" },
          data: { status: "NONAKTIF" },
        }),
        db.adminLog.create({
          data: {
            adminId: user.id,
            action: "SUSPEND_USER",
            targetType: "USER",
            targetId: id,
            reason: reason.trim(),
            metadata: JSON.stringify({
              nama: targetUser.nama,
              email: targetUser.email,
            }),
          },
        }),
      ])

      return apiSuccess(
        null,
        `User ${targetUser.nama} berhasil di-suspend. Semua listing di-nonaktifkan.`
      )
    } else {
      await db.$transaction([
        db.user.update({
          where: { id },
          data: { suspended: false, suspendedReason: null },
        }),
        db.adminLog.create({
          data: {
            adminId: user.id,
            action: "UNSUSPEND_USER",
            targetType: "USER",
            targetId: id,
            reason: reason || null,
            metadata: JSON.stringify({
              nama: targetUser.nama,
              email: targetUser.email,
            }),
          },
        }),
      ])

      return apiSuccess(
        null,
        `User ${targetUser.nama} berhasil di-unsuspend.`
      )
    }
  } catch (error) {
    console.error("Admin suspend user error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}