import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

// DELETE — Admin hapus user (beserta semua listing-nya)
export async function DELETE(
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

    // Prevent hapus diri sendiri
    if (id === session.user.id) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Kamu tidak bisa hapus akun sendiri. Gunakan halaman profil.",
        },
        { status: 400 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const { reason } = body

    if (!reason || reason.trim().length < 5) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Alasan penghapusan wajib diisi (min 5 karakter)" },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            listings: true,
            transaksi: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User tidak ditemukan" },
        { status: 404 }
      )
    }

    // Prevent hapus admin lain
    if (user.role === "ADMIN") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Tidak bisa menghapus akun admin lain" },
        { status: 403 }
      )
    }

    // Log dulu
    await db.adminLog.create({
      data: {
        adminId: session.user.id,
        action: "DELETE_USER",
        targetType: "USER",
        targetId: user.id,
        reason: reason.trim(),
        metadata: JSON.stringify({
          nama: user.nama,
          email: user.email,
          whatsapp: user.whatsapp,
          totalListing: user._count.listings,
          totalTransaksi: user._count.transaksi,
        }),
      },
    })

    // Hapus user (cascade akan hapus semua listing, bookmark, transaksi)
    await db.user.delete({ where: { id } })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `User ${user.nama} beserta ${user._count.listings} listing berhasil dihapus`,
    })
  } catch (error) {
    console.error("Admin delete user error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// PATCH — Admin suspend/unsuspend user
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
    const { action, reason } = body

    if (!["suspend", "unsuspend"].includes(action)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Action tidak valid" },
        { status: 400 }
      )
    }

    if (id === session.user.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Tidak bisa suspend akun sendiri" },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({ where: { id } })
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User tidak ditemukan" },
        { status: 404 }
      )
    }

    if (user.role === "ADMIN") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Tidak bisa suspend admin lain" },
        { status: 403 }
      )
    }

    if (action === "suspend") {
      if (!reason || reason.trim().length < 5) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Alasan suspend wajib diisi" },
          { status: 400 }
        )
      }

      await db.$transaction([
        db.user.update({
          where: { id },
          data: {
            suspended: true,
            suspendedReason: reason.trim(),
          },
        }),
        // Nonaktifkan semua listing user tsb
        db.listing.updateMany({
          where: { userId: id, status: "AKTIF" },
          data: { status: "NONAKTIF" },
        }),
        db.adminLog.create({
          data: {
            adminId: session.user.id,
            action: "SUSPEND_USER",
            targetType: "USER",
            targetId: id,
            reason: reason.trim(),
            metadata: JSON.stringify({
              nama: user.nama,
              email: user.email,
            }),
          },
        }),
      ])

      return NextResponse.json<ApiResponse>({
        success: true,
        message: `User ${user.nama} berhasil di-suspend. Semua listing di-nonaktifkan.`,
      })
    } else {
      // unsuspend
      await db.$transaction([
        db.user.update({
          where: { id },
          data: {
            suspended: false,
            suspendedReason: null,
          },
        }),
        db.adminLog.create({
          data: {
            adminId: session.user.id,
            action: "UNSUSPEND_USER",
            targetType: "USER",
            targetId: id,
            reason: reason || null,
            metadata: JSON.stringify({
              nama: user.nama,
              email: user.email,
            }),
          },
        }),
      ])

      return NextResponse.json<ApiResponse>({
        success: true,
        message: `User ${user.nama} berhasil di-unsuspend. User bisa aktifkan listing lagi.`,
      })
    }
  } catch (error) {
    console.error("Admin suspend user error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}