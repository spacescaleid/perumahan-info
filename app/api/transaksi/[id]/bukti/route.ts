import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

export async function POST(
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

    const { id } = await context.params
    const body = await request.json()
    const { buktiTransfer, bankTujuan, namaRekening, catatan } = body

    if (!buktiTransfer) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Bukti transfer wajib diupload" },
        { status: 400 }
      )
    }

    if (!bankTujuan) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Pilih bank tujuan transfer" },
        { status: 400 }
      )
    }

    if (!namaRekening || namaRekening.trim().length < 3) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Nama pengirim wajib diisi" },
        { status: 400 }
      )
    }

    const transaksi = await db.transaksi.findUnique({ where: { id } })
    if (!transaksi) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Transaksi tidak ditemukan" },
        { status: 404 }
      )
    }

    if (transaksi.userId !== session.user.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses" },
        { status: 403 }
      )
    }

    if (transaksi.status !== "PENDING") {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Transaksi tidak dalam status pending",
        },
        { status: 400 }
      )
    }

    await db.transaksi.update({
      where: { id },
      data: {
        buktiTransfer,
        bankTujuan,
        namaRekening: namaRekening.trim(),
        catatan: catatan?.trim() || null,
        status: "PROSES",
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message:
        "Bukti transfer berhasil diupload. Admin akan verifikasi dalam 1x24 jam.",
    })
  } catch (error) {
    console.error("Upload bukti error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}