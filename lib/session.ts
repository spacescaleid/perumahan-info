import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import type { ApiResponse } from "@/types"

export interface ValidatedUser {
  id: string
  nama: string
  email: string
  whatsapp: string
  role: string
  suspended: boolean
}

export interface SessionResult {
  user: ValidatedUser | null
  error: string | null
  status: number
}

/**
 * Validasi session + cek ulang ke database.
 * Mengatasi masalah JWT stale (user suspended/deleted tapi token masih valid).
 * Gunakan ini di SEMUA route yang butuh auth.
 */
export async function getValidatedSession(): Promise<SessionResult> {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return { user: null, error: "Kamu harus login", status: 401 }
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      nama: true,
      email: true,
      whatsapp: true,
      role: true,
      suspended: true,
    },
  })

  if (!user) {
    return { user: null, error: "Akun tidak ditemukan", status: 401 }
  }

  if (user.suspended) {
    return {
      user: null,
      error: "Akun kamu di-suspend. Hubungi admin untuk informasi.",
      status: 403,
    }
  }

  return { user, error: null, status: 200 }
}

/**
 * Validasi session + pastikan user adalah ADMIN.
 */
export async function getAdminSession(): Promise<SessionResult> {
  const result = await getValidatedSession()

  if (result.error) return result

  if (result.user?.role !== "ADMIN") {
    return {
      user: null,
      error: "Akses ditolak. Hanya admin.",
      status: 403,
    }
  }

  return result
}

/**
 * Helper untuk return error API yang konsisten.
 */
export function apiError(
  error: string,
  status: number = 400
): NextResponse<ApiResponse> {
  return NextResponse.json<ApiResponse>({ success: false, error }, { status })
}

/**
 * Helper untuk return sukses API yang konsisten.
 */
export function apiSuccess<T = unknown>(
  data?: T,
  message?: string,
  status: number = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, data, message },
    { status }
  )
}