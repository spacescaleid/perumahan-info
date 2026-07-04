import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params

    const transaksi = await db.transaksi.findFirst({
      where: { OR: [{ id }, { kode: id }] },
      include: {
        listing: {
          select: {
            id: true,
            judul: true,
            slug: true,
            foto: true,
            kota: true,
            provinsi: true,
          },
        },
        user: { select: { id: true, nama: true, email: true } },
      },
    })

    if (!transaksi) return apiError("Transaksi tidak ditemukan", 404)

    const isOwner = transaksi.userId === user.id
    const isAdmin = user.role === "ADMIN"

    if (!isOwner && !isAdmin) {
      return apiError("Kamu tidak punya akses", 403)
    }

    return apiSuccess({
      ...transaksi,
      nominal: Number(transaksi.nominal),
    })
  } catch (error) {
    console.error("Get transaksi error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params

    const transaksi = await db.transaksi.findUnique({ where: { id } })
    if (!transaksi) return apiError("Transaksi tidak ditemukan", 404)

    if (transaksi.userId !== user.id) {
      return apiError("Kamu tidak punya akses", 403)
    }

    if (transaksi.status !== "PENDING") {
      return apiError("Transaksi tidak bisa dibatalkan (sudah diproses)")
    }

    await db.transaksi.delete({ where: { id } })

    return apiSuccess(null, "Transaksi dibatalkan")
  } catch (error) {
    console.error("Cancel transaksi error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}