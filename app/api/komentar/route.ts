import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"
import { rateLimit, RATE_LIMITS, getRateLimitKey } from "@/lib/rate-limit"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) return apiError("listingId wajib diisi")

    const komentar = await db.komentar.findMany({
      where: { listingId, parentId: null },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, nama: true, role: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            user: { select: { id: true, nama: true, role: true } },
          },
        },
      },
    })

    return apiSuccess(komentar)
  } catch (error) {
    console.error("Get komentar error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

export async function POST(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  // Rate limit
  const limitKey = getRateLimitKey(request, "komentar", user.id)
  const limit = rateLimit(limitKey, RATE_LIMITS.KOMENTAR)
  if (!limit.allowed) {
    return apiError(
      `Terlalu banyak komentar. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      429
    )
  }

  try {
    const body = await request.json()
    const { listingId, isi, parentId } = body

    if (!listingId) return apiError("listingId wajib diisi")

    if (!isi || isi.trim().length < 3) {
      return apiError("Komentar minimal 3 karakter")
    }

    if (isi.trim().length > 1000) {
      return apiError("Komentar maksimal 1000 karakter")
    }

    const listing = await db.listing.findUnique({
      where: { id: listingId },
      select: { id: true, status: true },
    })

    if (!listing || listing.status === "NONAKTIF") {
      return apiError("Listing tidak ditemukan", 404)
    }

    if (parentId) {
      const parent = await db.komentar.findUnique({ where: { id: parentId } })
      if (!parent || parent.listingId !== listingId) {
        return apiError("Komentar yang di-reply tidak ditemukan", 404)
      }
    }

    const komentar = await db.komentar.create({
      data: {
        isi: isi.trim(),
        userId: user.id,
        listingId,
        parentId: parentId || null,
      },
      include: {
        user: { select: { id: true, nama: true, role: true } },
      },
    })

    return apiSuccess(komentar, "Komentar berhasil dikirim", 201)
  } catch (error) {
    console.error("Create komentar error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}