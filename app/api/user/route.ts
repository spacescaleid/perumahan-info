import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { validasiRegister } from "@/lib/validations"
import type { ApiResponse } from "@/types"

// POST — Register user baru
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const validation = validasiRegister(body)
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return NextResponse.json<ApiResponse>(
        { success: false, error: firstError },
        { status: 400 }
      )
    }

    const { nama, email, password, whatsapp } = body
    const emailLower = email.toLowerCase().trim()

    const existingUser = await db.user.findUnique({
      where: { email: emailLower },
    })

    if (existingUser) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await db.user.create({
      data: {
        nama: nama.trim(),
        email: emailLower,
        password: hashedPassword,
        whatsapp: whatsapp.trim(),
      },
      select: {
        id: true,
        nama: true,
        email: true,
        whatsapp: true,
        createdAt: true,
      },
    })

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: user,
        message: "Pendaftaran berhasil",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server. Coba lagi." },
      { status: 500 }
    )
  }
}

// DELETE — Hapus akun user (beserta semua listing-nya)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { password } = body

    if (!password) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Password wajib diisi untuk konfirmasi" },
        { status: 400 }
      )
    }

    // Verify password
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { password: true, email: true },
    })

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User tidak ditemukan" },
        { status: 404 }
      )
    }

    const passwordCocok = await bcrypt.compare(password, user.password)
    if (!passwordCocok) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Password salah. Akun tidak dihapus." },
        { status: 400 }
      )
    }

    // Hapus user (Prisma cascade akan hapus semua listing miliknya)
    await db.user.delete({
      where: { id: session.user.id },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Akun berhasil dihapus",
    })
  } catch (error) {
    console.error("Delete account error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}