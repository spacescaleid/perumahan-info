import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params

    const komentar = await db.komentar.findUnique({
      where: { id },
      select: { id: true, userId: true, isi: true, listingId: true },
    })

    if (!komentar) return apiError("Komentar tidak ditemukan", 404)

    const isOwner = komentar.userId === user.id
    const isAdmin = user.role === "ADMIN"

    if (!isOwner && !isAdmin) {
      return apiError("Kamu tidak punya akses", 403)
    }

    if (isAdmin && !isOwner) {
      await db.adminLog.create({
        data: {
          adminId: user.id,
          action: "DELETE_KOMENTAR",
          targetType: "KOMENTAR",
          targetId: id,
          reason: "Dihapus oleh admin",
          metadata: JSON.stringify({
            isi: komentar.isi.slice(0, 100),
            listingId: komentar.listingId,
          }),
        },
      })
    }

    await db.komentar.delete({ where: { id } })

    return apiSuccess(null, "Komentar berhasil dihapus")
  } catch (error) {
    console.error("Delete komentar error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}