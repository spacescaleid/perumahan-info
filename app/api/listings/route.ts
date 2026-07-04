import { NextRequest, NextResponse } from "next/server"
import { getValidatedSession } from "@/lib/session"
import { db } from "@/lib/db"
import { validasiListing } from "@/lib/validations"
import { generateSlug, getExpiredAt, stringifyFoto } from "@/lib/utils"
import { DAFTAR_PAKET } from "@/config/paket"
import type { ApiResponse } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const { user, error, status } = await getValidatedSession()
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: error! },
        { status }
      )
    }

    const body = await request.json()

    const tipeIklanFinal = "GRATIS"
    const dataToValidate = { ...body, tipeIklan: tipeIklanFinal }
    const validation = validasiListing(dataToValidate)
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return NextResponse.json<ApiResponse>(
        { success: false, error: firstError },
        { status: 400 }
      )
    }

    const paket = DAFTAR_PAKET.find((p) => p.id === tipeIklanFinal)
    if (!paket) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Paket iklan tidak valid" },
        { status: 400 }
      )
    }

    const fotoValid = Array.isArray(body.foto)
      ? body.foto.slice(0, paket.maxFoto)
      : []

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

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: { id: listing.id, slug },
        message: "Listing berhasil dipublikasikan",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}