import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  try {
    const { id } = await context.params
    const body = await request.json()
    const { buktiTransfer, bankTujuan, namaRekening, catatan } = body

    if (!buktiTransfer) return apiError("Bukti transfer wajib diupload")
    if (!bankTujuan) return apiError("Pilih bank tujuan transfer")
    if (!namaRekening || namaRekening.trim().length < 3) {
      return apiError("Nama pengirim wajib diisi")
    }

    // Server-side validation: URL harus dari Supabase kita
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (supabaseUrl && !buktiTransfer.startsWith(supabaseUrl)) {
      return apiError("URL bukti transfer tidak valid")
    }

    const transaksi = await db.transaksi.findUnique({ where: { id } })
    if (!transaksi) return apiError("Transaksi tidak ditemukan", 404)

    if (transaksi.userId !== user.id) {
      return apiError("Kamu tidak punya akses", 403)
    }

    if (transaksi.status !== "PENDING") {
      return apiError("Transaksi tidak dalam status pending")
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

    return apiSuccess(
      null,
      "Bukti transfer berhasil diupload. Admin akan verifikasi dalam 1x24 jam."
    )
  } catch (error) {
    console.error("Upload bukti error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}