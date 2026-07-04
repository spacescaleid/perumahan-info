import { NextRequest, NextResponse } from "next/server"
import { getValidatedSession } from "@/lib/session"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

// GET — ambil komentar per listing
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "listingId wajib diisi" },
        { status: 400 }
      )
    }

    const komentar = await db.komentar.findMany({
      where: {
        listingId,
        parentId: null, // hanya top-level
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, nama: true, role: true },
        },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            user: {
              select: { id: true, nama: true, role: true },
            },
          },
        },
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: komentar,
    })
  } catch (error) {
    console.error("Get komentar error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// POST — kirim komentar baru (harus login)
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
    const { listingId, isi, parentId } = body

    if (!listingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "listingId wajib diisi" },
        { status: 400 }
      )
    }

    if (!isi || isi.trim().length < 3) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Komentar minimal 3 karakter" },
        { status: 400 }
      )
    }

    if (isi.trim().length > 1000) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Komentar maksimal 1000 karakter" },
        { status: 400 }
      )
    }

    // Cek listing exists
    const listing = await db.listing.findUnique({
      where: { id: listingId },
      select: { id: true, status: true },
    })

    if (!listing || listing.status === "NONAKTIF") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    // Kalau reply, cek parent komentar exists
    if (parentId) {
      const parent = await db.komentar.findUnique({
        where: { id: parentId },
      })
      if (!parent || parent.listingId !== listingId) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Komentar yang di-reply tidak ditemukan" },
          { status: 404 }
        )
      }
    }

    const komentar = await db.komentar.create({
      data: {
        isi: isi.trim(),
        userId: user.id,
        listingId,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: { id: true, nama: true, role: true },
        },
      },
    })

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: komentar,
        message: "Komentar berhasil dikirim",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create komentar error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}