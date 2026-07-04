import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"
import { DAFTAR_PAKET } from "@/config/paket"
import { generateKodeTransaksi, getExpiredTransaksi } from "@/lib/transaksi"
import { rateLimit, RATE_LIMITS, getRateLimitKey } from "@/lib/rate-limit"

const PAKET_HIERARCHY: Record<string, number> = {
  GRATIS: 1,
  MENENGAH: 2,
  PREMIUM: 3,
}

export async function GET() {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const transaksi = await db.transaksi.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          select: { id: true, judul: true, slug: true, foto: true },
        },
      },
    })

    const data = transaksi.map((t) => ({
      ...t,
      nominal: Number(t.nominal),
    }))

    return apiSuccess(data)
  } catch (error) {
    console.error("Get transaksi error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

export async function POST(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  // Rate limit
  const limitKey = getRateLimitKey(request, "transaksi", user.id)
  const limit = rateLimit(limitKey, RATE_LIMITS.TRANSAKSI)
  if (!limit.allowed) {
    return apiError(
      `Terlalu banyak transaksi. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      429
    )
  }

  try {
    const body = await request.json()
    const { listingId, paketId } = body

    if (!listingId || !paketId) {
      return apiError("Data tidak lengkap")
    }

    if (paketId === "GRATIS") {
      return apiError("Paket gratis tidak perlu pembayaran")
    }

    const paket = DAFTAR_PAKET.find((p) => p.id === paketId)
    if (!paket) {
      return apiError("Paket tidak valid")
    }

    const listing = await db.listing.findUnique({ where: { id: listingId } })
    if (!listing) return apiError("Listing tidak ditemukan", 404)

    if (listing.userId !== user.id) {
      return apiError("Kamu tidak punya akses ke listing ini", 403)
    }

    // Validasi upgrade path
    const currentLevel = PAKET_HIERARCHY[listing.tipeIklan] || 1
    const targetLevel = PAKET_HIERARCHY[paketId] || 1

    if (targetLevel <= currentLevel) {
      return apiError(
        listing.tipeIklan === paketId
          ? `Listing kamu sudah paket ${paket.nama}`
          : `Tidak bisa downgrade dari ${listing.tipeIklan} ke ${paketId}`
      )
    }

    const existingPending = await db.transaksi.findFirst({
      where: {
        listingId,
        userId: user.id,
        status: { in: ["PENDING", "PROSES"] },
      },
    })

    if (existingPending) {
      return apiError(
        "Sudah ada transaksi aktif untuk listing ini. Selesaikan atau batalkan dulu.",
        409
      )
    }

    let kode = generateKodeTransaksi()
    while (await db.transaksi.findUnique({ where: { kode } })) {
      kode = generateKodeTransaksi()
    }

    const transaksi = await db.transaksi.create({
      data: {
        kode,
        userId: user.id,
        listingId,
        paketDipilih: paketId,
        nominal: BigInt(paket.harga),
        status: "PENDING",
        metode: "BANK_TRANSFER",
        expiredAt: getExpiredTransaksi(24),
      },
    })

    return apiSuccess(
      { id: transaksi.id, kode: transaksi.kode },
      "Transaksi berhasil dibuat",
      201
    )
  } catch (error) {
    console.error("Create transaksi error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}