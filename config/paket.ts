import type { PaketIklan } from "@/types"

export const DAFTAR_PAKET: PaketIklan[] = [
  {
    id: "GRATIS",
    nama: "Gratis",
    harga: 0,
    hargaLabel: "Rp 0",
    deskripsi: "Cocok untuk penjual perorangan yang mau coba dulu.",
    fitur: [
      "Iklan tayang 14 hari",
      "Maksimal 5 foto",
      "Tampil di listing biasa",
      "Kontak WhatsApp langsung",
    ],
    maxFoto: 5,
    durasiHari: 14,
    warna: {
      bg: "bg-white",
      border: "border-gray-200",
      text: "text-gray-900",
    },
    highlighted: false,
  },
  {
    id: "MENENGAH",
    nama: "Unggulan",
    harga: 149000,
    hargaLabel: "Rp 149.000",
    deskripsi: "Untuk penjual yang mau iklannya lebih cepat terlihat.",
    fitur: [
      "Iklan tayang 30 hari",
      "Maksimal 10 foto",
      "Tampil di section Unggulan",
      "Badge 'UNGGULAN' biru",
      "Kontak WhatsApp langsung",
      "Prioritas hasil pencarian",
    ],
    maxFoto: 10,
    durasiHari: 30,
    warna: {
      bg: "bg-blue-50/40",
      border: "border-blue-300",
      text: "text-blue-900",
    },
    highlighted: true,
  },
  {
    id: "PREMIUM",
    nama: "Premium",
    harga: 399000,
    hargaLabel: "Rp 399.000",
    deskripsi: "Untuk agen properti dan developer yang serius.",
    fitur: [
      "Iklan tayang 30 hari",
      "Maksimal 20 foto",
      "Tampil di banner paling atas",
      "Badge 'PREMIUM' emas",
      "Tombol WhatsApp langsung di kartu",
      "Prioritas #1 di pencarian",
      "Preview 2 foto di kartu",
    ],
    maxFoto: 20,
    durasiHari: 30,
    warna: {
      bg: "bg-amber-50/40",
      border: "border-amber-400",
      text: "text-amber-900",
    },
    highlighted: false,
  },
]

export function getPaket(id: string): PaketIklan | undefined {
  return DAFTAR_PAKET.find((p) => p.id === id)
}