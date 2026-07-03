import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

const VALID_STATUSES = ["AKTIF", "TERJUAL", "NONAKTIF"]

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

    const { id } = await context.params
    const body = await request.json()
    const { status } = body

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Status tidak valid" },
        { status: 400 }
      )
    }

    const existing = await db.listing.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    if (existing.userId !== session.user.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses ke listing ini" },
        { status: 403 }
      )
    }

    await db.listing.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Status listing berhasil diperbarui",
    })
  } catch (error) {
    console.error("Update status error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}