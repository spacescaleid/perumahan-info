import { Gift, MessageCircle, ImagePlus, ShieldCheck } from "lucide-react"

const keunggulan = [
  {
    icon: Gift,
    judul: "Pasang Iklan Gratis",
    deskripsi: "Tanpa komisi, tanpa biaya tersembunyi. Upgrade ke premium hanya kalau perlu.",
  },
  {
    icon: MessageCircle,
    judul: "Langsung WhatsApp Penjual",
    deskripsi: "Tidak ada perantara. Kamu bisa langsung ngobrol dengan pemilik atau agen.",
  },
  {
    icon: ImagePlus,
    judul: "Foto Lengkap & Jelas",
    deskripsi: "Setiap listing wajib punya foto. Kamu bisa lihat rumah tanpa perlu datang dulu.",
  },
  {
    icon: ShieldCheck,
    judul: "Aman & Terpercaya",
    deskripsi: "Semua penjual harus daftar dulu. Kami bantu blokir iklan yang mencurigakan.",
  },
]

export function SectionKeunggulan() {
  return (
    <section className="section-padding bg-white">
      <div className="container-main">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <div className="inline-block px-3 py-1 rounded-full bg-forest-light text-forest text-xs font-semibold mb-3">
            KENAPA PERUMAHAN.INFO
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 text-balance">
            Cara paling jujur cari & jual rumah
          </h2>
          <p className="text-gray-600">
            Kami cuma penghubung. Kamu yang pegang kendali sepenuhnya atas transaksi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {keunggulan.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.judul}
                className="relative p-5 rounded-xl bg-warm-bg border border-warm-border hover:border-forest hover:shadow-sm transition-all group"
              >
                <div className="w-11 h-11 rounded-lg bg-forest-light group-hover:bg-forest transition-colors flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-forest group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5">
                  {item.judul}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.deskripsi}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}