import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import {
  getValidatedSession,
  apiError,
  apiSuccess,
} from "@/lib/session"
import { db } from "@/lib/db"
import { validasiUpdateProfil, validasiGantiPassword } from "@/lib/validations"

// PUT — update nama & WhatsApp
export async function PUT(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const body = await request.json()
    const { nama, whatsapp } = body

    const validation = validasiUpdateProfil({ nama, whatsapp })
    if (!validation.valid) {
      return apiError(Object.values(validation.errors)[0])
    }

    const updated = await db.user.update({
      where: { id: user.id },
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

    return apiSuccess(updated, "Profil berhasil diperbarui")
  } catch (error) {
    console.error("Update profile error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}

// PATCH — ganti password
export async function PATCH(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const body = await request.json()
    const { passwordLama, passwordBaru, konfirmasiPassword } = body

    const validation = validasiGantiPassword({
      passwordLama,
      passwordBaru,
      konfirmasiPassword,
    })
    if (!validation.valid) {
      return apiError(Object.values(validation.errors)[0])
    }

    const userDb = await db.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    })

    if (!userDb) return apiError("User tidak ditemukan", 404)

    const passwordCocok = await bcrypt.compare(passwordLama, userDb.password)
    if (!passwordCocok) return apiError("Password lama salah")

    const hashedPassword = await bcrypt.hash(passwordBaru, 10)

    await db.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    })

    return apiSuccess(null, "Password berhasil diubah")
  } catch (error) {
    console.error("Change password error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}