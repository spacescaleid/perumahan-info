import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

// DELETE — Admin hapus listing manapun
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

    if (session.user.role !== "ADMIN") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Akses ditolak. Hanya admin." },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json().catch(() => ({}))
    const { reason } = body

    if (!reason || reason.trim().length < 5) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Alasan penghapusan wajib diisi (min 5 karakter)" },
        { status: 400 }
      )
    }

    const listing = await db.listing.findUnique({
      where: { id },
      include: {
        user: { select: { nama: true, email: true } },
      },
    })

    if (!listing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    // Log dulu SEBELUM hapus
    await db.adminLog.create({
      data: {
        adminId: session.user.id,
        action: "DELETE_LISTING",
        targetType: "LISTING",
        targetId: listing.id,
        reason: reason.trim(),
        metadata: JSON.stringify({
          judul: listing.judul,
          userId: listing.userId,
          userNama: listing.user.nama,
          userEmail: listing.user.email,
          tipeIklan: listing.tipeIklan,
        }),
      },
    })

    // Hapus listing
    await db.listing.delete({ where: { id } })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Listing berhasil dihapus oleh admin",
    })
  } catch (error) {
    console.error("Admin delete listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// PATCH — Admin ubah status listing (AKTIF/NONAKTIF)
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Akses ditolak" },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()
    const { status, reason } = body

    if (!["AKTIF", "NONAKTIF", "TERJUAL"].includes(status)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Status tidak valid" },
        { status: 400 }
      )
    }

    const listing = await db.listing.findUnique({ where: { id } })
    if (!listing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    await db.$transaction([
      db.listing.update({
        where: { id },
        data: { status },
      }),
      db.adminLog.create({
        data: {
          adminId: session.user.id,
          action: "UPDATE_LISTING_STATUS",
          targetType: "LISTING",
          targetId: id,
          reason: reason || null,
          metadata: JSON.stringify({
            judul: listing.judul,
            statusLama: listing.status,
            statusBaru: status,
          }),
        },
      }),
    ])

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `Status listing diubah menjadi ${status}`,
    })
  } catch (error) {
    console.error("Admin update listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}