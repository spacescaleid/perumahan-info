import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"

const VALID_STATUSES = ["AKTIF", "TERJUAL", "NONAKTIF"]

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params
    const body = await request.json()
    const { status: newStatus } = body

    if (!newStatus || !VALID_STATUSES.includes(newStatus)) {
      return apiError("Status tidak valid")
    }

    const existing = await db.listing.findUnique({ where: { id } })
    if (!existing) return apiError("Listing tidak ditemukan", 404)

    if (existing.userId !== user.id && user.role !== "ADMIN") {
      return apiError("Kamu tidak punya akses ke listing ini", 403)
    }

    await db.listing.update({
      where: { id },
      data: { status: newStatus },
    })

    return apiSuccess(null, "Status listing berhasil diperbarui")
  } catch (error) {
    console.error("Update status error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}