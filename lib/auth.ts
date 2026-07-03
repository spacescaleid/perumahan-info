import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/auth/masuk",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password wajib diisi")
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        })

        if (!user) {
          throw new Error("Email tidak terdaftar")
        }

        // Cek suspended
        if (user.suspended) {
          throw new Error(
            `Akun kamu di-suspend. Alasan: ${user.suspendedReason || "Melanggar aturan"}. Hubungi admin.`
          )
        }

        const passwordCocok = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!passwordCocok) {
          throw new Error("Password salah")
        }

        return {
          id: user.id,
          email: user.email,
          name: user.nama,
          nama: user.nama,
          whatsapp: user.whatsapp,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
}