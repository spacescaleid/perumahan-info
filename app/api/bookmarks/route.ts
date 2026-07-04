import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// GET — cek bookmark (boleh guest, return false)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return apiSuccess({ bookmarked: false })
    }

    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) return apiError("listingId wajib diisi")

    const bookmark = await db.bookmark.findUnique({
      where: {
        userId_listingId: {
          userId: session.user.id,
          listingId,
        },
      },
    })

    return apiSuccess({ bookmarked: !!bookmark })
  } catch (error) {
    console.error("Get bookmark error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

// POST — tambah bookmark
export async function POST(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const body = await request.json()
    const { listingId } = body

    if (!listingId) return apiError("listingId wajib diisi")

    const listing = await db.listing.findUnique({ where: { id: listingId } })
    if (!listing) return apiError("Listing tidak ditemukan", 404)

    await db.bookmark.upsert({
      where: {
        userId_listingId: { userId: user.id, listingId },
      },
      create: { userId: user.id, listingId },
      update: {},
    })

    return apiSuccess(null, "Listing berhasil disimpan")
  } catch (error) {
    console.error("Add bookmark error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

// DELETE — hapus bookmark
export async function DELETE(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) return apiError("listingId wajib diisi")

    await db.bookmark.deleteMany({
      where: { userId: user.id, listingId },
    })

    return apiSuccess(null, "Listing dihapus dari tersimpan")
  } catch (error) {
    console.error("Delete bookmark error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}