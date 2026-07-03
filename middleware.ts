import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  const isAuth = !!token
  const { pathname } = request.nextUrl

  // Route yang wajib login
  const protectedRoutes = ["/dashboard", "/pasang-iklan"]
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  // Route auth (login/daftar)
  const authRoutes = ["/auth/masuk", "/auth/daftar"]
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))

  // Kalau belum login tapi akses protected route → redirect ke login
  if (isProtected && !isAuth) {
    const loginUrl = new URL("/auth/masuk", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Kalau sudah login tapi akses auth route → redirect ke dashboard
  if (isAuthRoute && isAuth) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pasang-iklan/:path*",
    "/auth/:path*",
  ],
}