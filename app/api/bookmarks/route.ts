import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

// GET — cek apakah listing sudah di-bookmark (untuk single listing)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>({
        success: true,
        data: { bookmarked: false },
      })
    }

    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "listingId wajib diisi" },
        { status: 400 }
      )
    }

    const bookmark = await db.bookmark.findUnique({
      where: {
        userId_listingId: {
          userId: session.user.id,
          listingId,
        },
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { bookmarked: !!bookmark },
    })
  } catch (error) {
    console.error("Get bookmark error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// POST — tambah bookmark
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login dulu" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { listingId } = body

    if (!listingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "listingId wajib diisi" },
        { status: 400 }
      )
    }

    // Cek listing exists
    const listing = await db.listing.findUnique({
      where: { id: listingId },
    })
    if (!listing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Listing tidak ditemukan" },
        { status: 404 }
      )
    }

    // Upsert (tidak error kalau sudah ada)
    await db.bookmark.upsert({
      where: {
        userId_listingId: {
          userId: session.user.id,
          listingId,
        },
      },
      create: {
        userId: session.user.id,
        listingId,
      },
      update: {},
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Listing berhasil disimpan",
    })
  } catch (error) {
    console.error("Add bookmark error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// DELETE — hapus bookmark
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Kamu harus login" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get("listingId")

    if (!listingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "listingId wajib diisi" },
        { status: 400 }
      )
    }

    await db.bookmark.deleteMany({
      where: {
        userId: session.user.id,
        listingId,
      },
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "Listing dihapus dari tersimpan",
    })
  } catch (error) {
    console.error("Delete bookmark error:", error)
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}