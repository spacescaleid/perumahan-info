import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import {
  getValidatedSession,
  apiError,
  apiSuccess,
} from "@/lib/session"
import { db } from "@/lib/db"
import { validasiRegister } from "@/lib/validations"
import { rateLimit, RATE_LIMITS, getRateLimitKey } from "@/lib/rate-limit"

// POST — Register user baru (rate limited)
export async function POST(request: NextRequest) {
  const limitKey = getRateLimitKey(request, "register")
  const limit = rateLimit(limitKey, RATE_LIMITS.REGISTER)
  if (!limit.allowed) {
    return apiError(
      `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      429
    )
  }

  try {
    const body = await request.json()

    const validation = validasiRegister(body)
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return apiError(firstError)
    }

    const { nama, email, password, whatsapp } = body
    const emailLower = email.toLowerCase().trim()

    const existingUser = await db.user.findUnique({
      where: { email: emailLower },
    })

    if (existingUser) {
      return apiError("Email sudah terdaftar. Silakan masuk.", 409)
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

    return apiSuccess(user, "Pendaftaran berhasil", 201)
  } catch (error) {
    console.error("Register error:", error)
    return apiError("Terjadi kesalahan server. Coba lagi.", 500)
  }
}

// DELETE — Hapus akun user
export async function DELETE(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const body = await request.json()
    const { password } = body

    if (!password) {
      return apiError("Password wajib diisi untuk konfirmasi")
    }

    const userDb = await db.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    })

    if (!userDb) return apiError("User tidak ditemukan", 404)

    const passwordCocok = await bcrypt.compare(password, userDb.password)
    if (!passwordCocok) {
      return apiError("Password salah. Akun tidak dihapus.")
    }

    await db.user.delete({ where: { id: user.id } })

    return apiSuccess(null, "Akun berhasil dihapus")
  } catch (error) {
    console.error("Delete account error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}