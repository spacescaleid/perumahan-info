import Link from "next/link"
import { Home, ArrowLeft } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-warm-bg flex flex-col">
      {/* Header sederhana */}
      <header className="border-b border-warm-border bg-white">
        <div className="container-main">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-forest rounded-lg flex items-center justify-center">
                <Home className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-lg text-gray-900">
                perumahan<span className="text-forest">.info</span>
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kembali ke beranda</span>
              <span className="sm:hidden">Beranda</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Konten */}
      <main className="flex-1 flex items-center justify-center py-8 md:py-12">
        {children}
      </main>

      {/* Footer minimal */}
      <footer className="py-4 border-t border-warm-border">
        <div className="container-main text-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} perumahan.info. Semua hak dilindungi.
          </p>
        </div>
      </footer>
    </div>
  )
}