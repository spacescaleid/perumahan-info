import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { DAFTAR_PAKET } from "@/config/paket"
import { generateKodeTransaksi, getExpiredTransaksi } from "@/lib/transaksi"
import type { ApiResponse } from "@/types"

// Hierarki paket: PREMIUM (3) > MENENGAH (2) > GRATIS (1)
const PAKET_HIERARCHY: Record<string, number> = {
  GRATIS: 1,
  MENENGAH: 2,
  PREMIUM: 3,
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const transaksi = await db.transaksi.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          select: {
            id: true,
            judul: true,
            slug: true,
            foto: true,
          },
        },
      },
    })

    const data = transaksi.map((t) => ({
      ...t,
      nominal: Number(t.nominal),
    }))

    return NextResponse.json<ApiResponse>({
      success: true,
      data,
    })
  } catch (error) {
    console.error("Get transaksi error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { listingId, paketId } = body

    if (!listingId || !paketId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Data tidak lengkap" },
        { status: 400 }
      )
    }

    if (paketId === "GRATIS") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Paket gratis tidak perlu pembayaran" },
        { status: 400 }
      )
    }

    const paket = DAFTAR_PAKET.find((p) => p.id === paketId)
    if (!paket) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Paket tidak valid" },
        { status: 400 }
      )
    }

    const listing = await db.listing.findUnique({
      where: { id: listingId },
    })
    if (!listing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }
    if (listing.userId !== session.user.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses ke listing ini" },
        { status: 403 }
      )
    }

    // Validasi upgrade path: paket target harus lebih tinggi dari paket saat ini
    const currentLevel = PAKET_HIERARCHY[listing.tipeIklan] || 1
    const targetLevel = PAKET_HIERARCHY[paketId] || 1

    if (targetLevel <= currentLevel) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error:
            listing.tipeIklan === paketId
              ? `Listing kamu sudah paket ${paket.nama}`
              : `Tidak bisa downgrade dari ${listing.tipeIklan} ke ${paketId}`,
        },
        { status: 400 }
      )
    }

    const existingPending = await db.transaksi.findFirst({
      where: {
        listingId,
        userId: session.user.id,
        status: { in: ["PENDING", "PROSES"] },
      },
    })

    if (existingPending) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Sudah ada transaksi aktif untuk listing ini. Selesaikan atau batalkan dulu.",
          data: { existingKode: existingPending.kode },
        },
        { status: 409 }
      )
    }

    let kode = generateKodeTransaksi()
    while (await db.transaksi.findUnique({ where: { kode } })) {
      kode = generateKodeTransaksi()
    }

    const transaksi = await db.transaksi.create({
      data: {
        kode,
        userId: session.user.id,
        listingId,
        paketDipilih: paketId,
        nominal: BigInt(paket.harga),
        status: "PENDING",
        metode: "BANK_TRANSFER",
        expiredAt: getExpiredTransaksi(24),
      },
    })

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: { id: transaksi.id, kode: transaksi.kode },
        message: "Transaksi berhasil dibuat",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create transaksi error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}