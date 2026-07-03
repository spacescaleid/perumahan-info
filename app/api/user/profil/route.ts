import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import bcrypt from "bcryptjs"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { validasiUpdateProfil, validasiGantiPassword } from "@/lib/validations"
import type { ApiResponse } from "@/types"

// PUT — update nama & WhatsApp
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { nama, whatsapp } = body

    const validation = validasiUpdateProfil({ nama, whatsapp })
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return NextResponse.json<ApiResponse>(
        { success: false, error: firstError },
        { status: 400 }
      )
    }

    const updated = await db.user.update({
      where: { id: session.user.id },
      data: {
        nama: nama.trim(),
        whatsapp: whatsapp.trim(),
      },
      select: {
        id: true,
        nama: true,
        email: true,
        whatsapp: true,
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: updated,
      message: "Profil berhasil diperbarui",
    })
  } catch (error) {
    console.error("Update profile error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// PATCH — ganti password
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { passwordLama, passwordBaru, konfirmasiPassword } = body

    const validation = validasiGantiPassword({
      passwordLama,
      passwordBaru,
      konfirmasiPassword,
    })
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return NextResponse.json<ApiResponse>(
        { success: false, error: firstError },
        { status: 400 }
      )
    }

    // Verify password lama
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    })

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User tidak ditemukan" },
        { status: 404 }
      )
    }

    const passwordCocok = await bcrypt.compare(passwordLama, user.password)
    if (!passwordCocok) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Password lama salah" },
        { status: 400 }
      )
    }

    // Hash password baru
    const hashedPassword = await bcrypt.hash(passwordBaru, 10)

    await db.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Password berhasil diubah",
    })
  } catch (error) {
    console.error("Change password error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}