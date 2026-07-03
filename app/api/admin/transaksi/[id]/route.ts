import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { DAFTAR_PAKET } from "@/config/paket"
import { getExpiredAt } from "@/lib/utils"
import type { ApiResponse } from "@/types"

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Akses ditolak. Hanya admin." },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()
    const { action, reason } = body

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Action tidak valid" },
        { status: 400 }
      )
    }

    const transaksi = await db.transaksi.findUnique({
      where: { id },
      include: { listing: true },
    })

    if (!transaksi) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Transaksi tidak ditemukan" },
        { status: 404 }
      )
    }

    if (transaksi.status !== "PROSES") {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Transaksi tidak dalam status PROSES. Tidak bisa diubah.",
        },
        { status: 400 }
      )
    }

    if (action === "approve") {
      const paket = DAFTAR_PAKET.find((p) => p.id === transaksi.paketDipilih)
      if (!paket) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Paket tidak valid" },
          { status: 400 }
        )
      }

      await db.$transaction([
        db.transaksi.update({
          where: { id },
          data: {
            status: "SUKSES",
            approvedAt: new Date(),
            approvedBy: session.user.id,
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
      ])

      return NextResponse.json<ApiResponse>({
        success: true,
        message: `Transaksi ${transaksi.kode} disetujui. Listing sudah di-upgrade ke ${paket.nama}.`,
      })
    } else {
      if (!reason || reason.trim().length < 5) {
        return NextResponse.json<ApiResponse>(
          {
            success: false,
            error: "Alasan penolakan wajib diisi (min 5 karakter)",
          },
          { status: 400 }
        )
      }

      await db.transaksi.update({
        where: { id },
        data: {
          status: "GAGAL",
          rejectedAt: new Date(),
          rejectedReason: reason.trim(),
        },
      })

      return NextResponse.json<ApiResponse>({
        success: true,
        message: `Transaksi ${transaksi.kode} ditolak.`,
      })
    }
  } catch (error) {
    console.error("Admin approve error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}