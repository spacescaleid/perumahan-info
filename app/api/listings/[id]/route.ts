import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { validasiListing } from "@/lib/validations"
import { stringifyFoto, generateSlug, bigIntToNumber } from "@/lib/utils"
import { DAFTAR_PAKET } from "@/config/paket"
import type { ApiResponse } from "@/types"

// GET — ambil detail listing
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const listing = await db.listing.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            email: true,
            whatsapp: true,
            createdAt: true,
          },
        },
      },
    })

    if (!listing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { ...listing, harga: bigIntToNumber(listing.harga) },
    })
  } catch (error) {
    console.error("Get listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// PUT — update listing (oleh pemilik)
export async function PUT(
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

    // Cek suspended
    const currentUser = await db.user.findUnique({
      where: { id: session.user.id },
      select: { suspended: true },
    })
    if (currentUser?.suspended) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Akun kamu sedang di-suspend. Hubungi admin." },
        { status: 403 }
      )
    }

    const { id } = await context.params

    const existing = await db.listing.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }
    if (existing.userId !== session.user.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses ke listing ini" },
        { status: 403 }
      )
    }

    const body = await request.json()

    // tipeIklan tidak bisa diubah via edit — hanya lewat payment
    const tipeIklanFinal = existing.tipeIklan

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
    const maxFoto = paket?.maxFoto || 5
    const fotoValid = Array.isArray(body.foto)
      ? body.foto.slice(0, maxFoto)
      : []

    const slug =
      body.judul !== existing.judul
        ? generateSlug(body.judul, id)
        : existing.slug

    const updated = await db.listing.update({
      where: { id },
      data: {
        judul: body.judul.trim(),
        slug,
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
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { id: updated.id, slug: updated.slug },
      message: "Listing berhasil diperbarui",
    })
  } catch (error) {
    console.error("Update listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// DELETE — hapus listing (oleh pemilik ATAU admin)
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

    const { id } = await context.params

    const existing = await db.listing.findUnique({
      where: { id },
      include: {
        user: { select: { nama: true, email: true } },
      },
    })

    if (!existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    const isOwner = existing.userId === session.user.id
    const isAdmin = session.user.role === "ADMIN"

    if (!isOwner && !isAdmin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu tidak punya akses ke listing ini" },
        { status: 403 }
      )
    }

    // Admin perlu alasan, user pemilik tidak
    if (isAdmin && !isOwner) {
      let body: any = {}
      try {
        body = await request.json()
      } catch {}

      const reason = body?.reason
      if (!reason || reason.trim().length < 5) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Alasan penghapusan wajib diisi (min 5 karakter)" },
          { status: 400 }
        )
      }

      // Log admin action
      await db.adminLog.create({
        data: {
          adminId: session.user.id,
          action: "DELETE_LISTING",
          targetType: "LISTING",
          targetId: existing.id,
          reason: reason.trim(),
          metadata: JSON.stringify({
            judul: existing.judul,
            userId: existing.userId,
            userNama: existing.user.nama,
            userEmail: existing.user.email,
            tipeIklan: existing.tipeIklan,
          }),
        },
      })
    }

    await db.listing.delete({ where: { id } })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Listing berhasil dihapus",
    })
  } catch (error) {
    console.error("Delete listing error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}