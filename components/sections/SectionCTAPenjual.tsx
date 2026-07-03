import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

export function SectionCTAPenjual() {
  return (
    <section className="section-padding">
      <div className="container-main">
        <div className="relative overflow-hidden rounded-2xl bg-forest genteng-bg p-8 md:p-12">
          {/* Decorative circle */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-forest-dark rounded-full blur-3xl opacity-40 translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-forest-dark rounded-full blur-3xl opacity-30 -translate-x-1/3 translate-y-1/3" />

          <div className="relative max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span className="text-xs font-medium text-white/90">
                100% GRATIS untuk 5 iklan pertama
              </span>
            </div>

            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3 text-balance leading-tight">
              Mau jual rumah? <br className="md:hidden" />
              Pasang iklan sekarang juga.
            </h2>

            <p className="text-white/80 mb-8 max-w-lg mx-auto">
              Ribuan pencari rumah baru menunggu setiap hari. Foto rumahmu, tulis deskripsinya, dan biarkan pembeli menghubungimu langsung via WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/pasang-iklan"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-warm-bg text-forest font-semibold transition-colors w-full sm:w-auto"
              >
                Pasang Iklan Gratis
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/paket"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-white/30 hover:bg-white/10 text-white font-semibold transition-colors w-full sm:w-auto"
              >
                Lihat Paket Premium
              </Link>
            </div>

            <p className="text-sm text-white/60 mt-6">
              Tidak butuh kartu kredit. Selesai daftar, langsung bisa pasang iklan.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}