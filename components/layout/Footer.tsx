import Link from "next/link"
import { Home, Mail, MessageCircle, AtSign } from "lucide-react"

const footerLinks = {
  Properti: [
    { label: "Rumah Dijual", href: "/cari?tipeTransaksi=DIJUAL&tipeProperti=RUMAH" },
    { label: "Rumah Disewa", href: "/cari?tipeTransaksi=DISEWA&tipeProperti=RUMAH" },
    { label: "Apartemen", href: "/cari?tipeProperti=APARTEMEN" },
    { label: "Ruko", href: "/cari?tipeProperti=RUKO" },
    { label: "Tanah", href: "/cari?tipeProperti=TANAH" },
  ],
  Penjual: [
    { label: "Pasang Iklan Gratis", href: "/pasang-iklan" },
    { label: "Paket Premium", href: "/dashboard/paket" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "Cara Kerja", href: "/cara-kerja" },
  ],
  Informasi: [
    { label: "Tentang Kami", href: "/tentang" },
    { label: "Hubungi Kami", href: "/kontak" },
    { label: "Kebijakan Privasi", href: "/privasi" },
    { label: "Syarat & Ketentuan", href: "/syarat" },
  ],
}

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="container-main py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-forest rounded-lg flex items-center justify-center">
                <Home className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-lg text-white">
                perumahan<span className="text-forest-light">.info</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-5 max-w-xs">
              Marketplace properti Indonesia. Hubungkan pembeli dan penjual langsung via WhatsApp. Tanpa perantara, tanpa komisi.
            </p>
            <div className="flex flex-col gap-2.5">
              <a
                href="mailto:corporate@waluya.co.id"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                corporate@waluya.co.id
              </a>
              <a
                href="https://wa.me/628119660647"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                +62 811-9660-647
              </a>
              <a
                href="https://instagram.com/perumahan.info"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <AtSign className="w-4 h-4" />
                @perumahan.info
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([kategori, links]) => (
            <div key={kategori}>
              <h3 className="font-semibold text-white mb-4 text-sm">
                {kategori}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} perumahan.info. Semua hak dilindungi.
          </p>
          <p className="text-sm text-gray-500">
            Menghubungkan pembeli dan penjual properti di Indonesia
          </p>
        </div>
      </div>
    </footer>
  )
}