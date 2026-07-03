import Link from "next/link"
import { SearchBar } from "@/components/search/SearchBar"
import { KOTA_POPULER } from "@/config/provinsi"

const TIPE_TABS = [
  { label: "Semua", href: "/cari" },
  { label: "Rumah", href: "/cari?tipeProperti=RUMAH" },
  { label: "Apartemen", href: "/cari?tipeProperti=APARTEMEN" },
  { label: "Ruko", href: "/cari?tipeProperti=RUKO" },
  { label: "Tanah", href: "/cari?tipeProperti=TANAH" },
]

export function HeroSearch() {
  return (
    <section className="relative bg-forest genteng-bg overflow-hidden">
      {/* Decorative circle blur */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-forest-dark rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/3" />

      <div className="container-main relative py-12 md:py-16 lg:py-20">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-forest-light animate-pulse" />
            <span className="text-xs font-medium text-white/90">
              Pasang iklan gratis, tanpa komisi
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 text-balance leading-tight">
            Rumah Baru, Hidup Baru
          </h1>
          <p className="text-white/80 text-base md:text-lg mb-8 max-w-xl mx-auto">
            Cari rumah, apartemen, ruko, dan tanah di seluruh Indonesia. Hubungi penjual langsung via WhatsApp.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-6">
            <SearchBar variant="hero" />
          </div>

          {/* Tipe tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {TIPE_TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className="px-4 py-1.5 text-sm rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white/90 transition-colors"
              >
                {tab.label}
              </Link>
            ))}
          </div>

          {/* Kota populer */}
          <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1.5 text-sm">
            <span className="text-white/60">Populer:</span>
            {KOTA_POPULER.slice(0, 6).map((kota, idx) => (
              <span key={kota} className="inline-flex items-center gap-3">
                <Link
                  href={`/cari?lokasi=${encodeURIComponent(kota)}`}
                  className="text-white/90 hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  {kota}
                </Link>
                {idx < 5 && <span className="text-white/30">·</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}