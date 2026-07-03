import type { Metadata } from "next"
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/components/layout/AuthProvider"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-jetbrains",
  display: "swap",
  weight: ["400", "500"],
})

export const metadata: Metadata = {
  metadataBase: new URL("https://perumahan.info"),
  title: {
    default: "Perumahan.info — Rumah Baru, Hidup Baru",
    template: "%s | Perumahan.info",
  },
  description:
    "Marketplace properti Indonesia. Cari rumah, apartemen, ruko, dan tanah. Hubungi penjual langsung via WhatsApp — tanpa perantara, tanpa komisi.",
  keywords: [
    "jual rumah",
    "beli rumah",
    "sewa rumah",
    "properti indonesia",
    "perumahan",
    "rumah dijual",
    "apartemen",
    "ruko",
    "tanah",
  ],
  authors: [{ name: "Perumahan.info" }],
  creator: "Perumahan.info",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://perumahan.info",
    siteName: "Perumahan.info",
    title: "Perumahan.info — Rumah Baru, Hidup Baru",
    description:
      "Cari dan pasang iklan properti gratis. Hubungi penjual langsung via WhatsApp.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Perumahan.info",
    description: "Marketplace properti Indonesia.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  )
}