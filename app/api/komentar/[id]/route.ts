import { NextRequest, NextResponse } from "next/server"
import { getValidatedSession } from "@/lib/session"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

// DELETE — hapus komentar (oleh pemilik komentar ATAU admin)
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, error, status } = await getValidatedSession()
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: error! },
        { status }
      )
    }

    const { id } = await context.params

    const komentar = await db.komentar.findUnique({
      where: { id },
      select: { id: true, userId: true, isi: true, listingId: true },
    })

    if (!komentar) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Komentar tidak ditemukan" },
        { status: 404 }
      )
    }

    const isOwner = komentar.userId === user.id
    const isAdmin = user.role === "ADMIN"

    if (!isOwner && !isAdmin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses" },
        { status: 403 }
      )
    }

    // Admin log kalau dihapus oleh admin
    if (isAdmin && !isOwner) {
      await db.adminLog.create({
        data: {
          adminId: user.id,
          action: "DELETE_KOMENTAR",
          targetType: "KOMENTAR",
          targetId: id,
          reason: "Dihapus oleh admin",
          metadata: JSON.stringify({
            isi: komentar.isi.slice(0, 100),
            listingId: komentar.listingId,
          }),
        },
      })
    }

    // Hapus komentar beserta semua reply-nya (cascade)
    await db.komentar.delete({ where: { id } })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Komentar berhasil dihapus",
    })
  } catch (error) {
    console.error("Delete komentar error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}