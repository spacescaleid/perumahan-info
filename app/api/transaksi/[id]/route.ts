import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

export async function GET(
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

    const transaksi = await db.transaksi.findFirst({
      where: {
        OR: [{ id }, { kode: id }],
      },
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
        user: {
          select: {
            id: true,
            nama: true,
            email: true,
          },
        },
      },
    })

    if (!transaksi) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Transaksi tidak ditemukan" },
        { status: 404 }
      )
    }

    const isOwner = transaksi.userId === session.user.id
    const isAdmin = session.user.role === "ADMIN"

    if (!isOwner && !isAdmin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses" },
        { status: 403 }
      )
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        ...transaksi,
        nominal: Number(transaksi.nominal),
      },
    })
  } catch (error) {
    console.error("Get transaksi error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
          error: "Transaksi tidak bisa dibatalkan (sudah diproses)",
        },
        { status: 400 }
      )
    }

    await db.transaksi.delete({ where: { id } })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Transaksi dibatalkan",
    })
  } catch (error) {
    console.error("Cancel transaksi error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}