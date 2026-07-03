import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { validasiListing } from "@/lib/validations"
import { generateSlug, getExpiredAt, stringifyFoto } from "@/lib/utils"
import { DAFTAR_PAKET } from "@/config/paket"
import type { ApiResponse } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login terlebih dahulu" },
        { status: 401 }
      )
    }

    const body = await request.json()

    const validation = validasiListing(body)
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0]
      return NextResponse.json<ApiResponse>(
        { success: false, error: firstError },
        { status: 400 }
      )
    }

    const paket = DAFTAR_PAKET.find((p) => p.id === body.tipeIklan)
    if (!paket) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Paket iklan tidak valid" },
        { status: 400 }
      )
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
        foto: stringifyFoto(body.foto),
        tipeIklan: body.tipeIklan,
        status: "AKTIF",
        userId: session.user.id,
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
      { success: false, error: "Terjadi kesalahan server. Coba lagi." },
      { status: 500 }
    )
  }
}