import { NextRequest } from "next/server"
import { getValidatedSession, apiError, apiSuccess } from "@/lib/session"
import { db } from "@/lib/db"
import { validasiListing } from "@/lib/validations"
import { generateSlug, getExpiredAt, stringifyFoto } from "@/lib/utils"
import { DAFTAR_PAKET } from "@/config/paket"
import { rateLimit, RATE_LIMITS, getRateLimitKey } from "@/lib/rate-limit"

export async function POST(request: NextRequest) {
  const { user, error, status } = await getValidatedSession()
  if (!user) return apiError(error!, status)

  // Rate limit
  const limitKey = getRateLimitKey(request, "listing", user.id)
  const limit = rateLimit(limitKey, RATE_LIMITS.LISTING_CREATE)
  if (!limit.allowed) {
    return apiError(
      `Terlalu banyak pembuatan listing. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      429
    )
  }

  try {
    const body = await request.json()

    const tipeIklanFinal = "GRATIS"
    const dataToValidate = { ...body, tipeIklan: tipeIklanFinal }
    const validation = validasiListing(dataToValidate)
    if (!validation.valid) {
      return apiError(Object.values(validation.errors)[0])
    }

    const paket = DAFTAR_PAKET.find((p) => p.id === tipeIklanFinal)
    if (!paket) return apiError("Paket iklan tidak valid")

    // Server-side foto validation
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const fotoValid = Array.isArray(body.foto)
      ? body.foto
          .filter((url: string) => {
            if (typeof url !== "string") return false
            // Kalau env supabase di-set, foto HARUS dari domain supabase
            if (supabaseUrl) return url.startsWith(supabaseUrl)
            return true
          })
          .slice(0, paket.maxFoto)
      : []

    if (fotoValid.length === 0) {
      return apiError("Minimal 1 foto valid wajib diupload")
    }

    const listing = await db.listing.create({
      data: {
        judul: body.judul.trim(),
        slug: "temp-slug",
        deskripsi: body.deskripsi.trim(),
        harga: BigInt(body.harga),
        tipeTransaksi: body.tipeTransaksi,
        tipeProperti: body.tipeProperti,
        provinsi: body.provinsi,
        kota: body.kota,
        kecamatan: body.kecamatan || null,
        alamat: body.alamat,
        luasTanah: body.luasTanah,
        luasBangunan: body.luasBangunan || null,
        kamarTidur: body.kamarTidur || null,
        kamarMandi: body.kamarMandi || null,
        garasi: body.garasi || null,
        kondisi: body.kondisi || null,
        sertifikat: body.sertifikat || null,
        tahunDibangun: body.tahunDibangun || null,
        foto: stringifyFoto(fotoValid),
        tipeIklan: tipeIklanFinal,
        status: "AKTIF",
        userId: user.id,
        expiredAt: getExpiredAt(paket.durasiHari),
      },
    })

    const slug = generateSlug(listing.judul, listing.id)
    await db.listing.update({
      where: { id: listing.id },
      data: { slug },
    })

    return apiSuccess(
      { id: listing.id, slug },
      "Listing berhasil dipublikasikan",
      201
    )
  } catch (error) {
    console.error("Create listing error:", error)
    return apiError("Terjadi kesalahan server", 500)
  }
}