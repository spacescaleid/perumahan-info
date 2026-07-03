export type TipeTransaksi = "DIJUAL" | "DISEWA"
export type TipeProperti = "RUMAH" | "APARTEMEN" | "RUKO" | "TANAH"
export type TipeIklan = "PREMIUM" | "MENENGAH" | "GRATIS"
export type StatusListing = "AKTIF" | "TERJUAL" | "NONAKTIF" | "EXPIRED"
export type Kondisi = "BARU" | "BEKAS"
export type StatusTransaksi = "PENDING" | "PROSES" | "SUKSES" | "GAGAL" | "EXPIRED"
export type MetodePembayaran = "BANK_TRANSFER" | "EWALLET" | "QRIS"
export type UserRole = "USER" | "ADMIN"

export interface UserPublic {
  id: string
  nama: string
  email: string
  whatsapp: string
  createdAt: Date
}

export interface Listing {
  id: string
  judul: string
  slug: string
  deskripsi: string
  harga: number
  tipeTransaksi: TipeTransaksi
  tipeProperti: TipeProperti
  provinsi: string
  kota: string
  kecamatan?: string | null
  alamat: string
  luasTanah: number
  luasBangunan?: number | null
  kamarTidur?: number | null
  kamarMandi?: number | null
  garasi?: number | null
  kondisi?: Kondisi | null
  sertifikat?: string | null
  tahunDibangun?: number | null
  foto: string[]
  tipeIklan: TipeIklan
  status: StatusListing
  userId: string
  user?: UserPublic
  expiredAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface ListingCardData {
  id: string
  judul: string
  slug: string
  harga: number
  kota: string
  provinsi: string
  luasTanah: number
  luasBangunan?: number | null
  kamarTidur?: number | null
  kamarMandi?: number | null
  garasi?: number | null
  foto: string[]
  tipeIklan: TipeIklan
  tipeTransaksi: TipeTransaksi
  tipeProperti: TipeProperti
  createdAt: Date
  status?: StatusListing
}

export interface SearchFilters {
  lokasi?: string
  tipeTransaksi?: TipeTransaksi
  tipeProperti?: TipeProperti
  hargaMin?: number
  hargaMax?: number
  kamarTidur?: number
  luasTanahMin?: number
  page?: number
  sort?: "terbaru" | "harga-terendah" | "harga-tertinggi"
}

export interface PaketIklan {
  id: TipeIklan
  nama: string
  harga: number
  hargaLabel: string
  deskripsi: string
  fitur: string[]
  maxFoto: number
  durasiHari: number
  warna: {
    bg: string
    border: string
    text: string
  }
  highlighted: boolean
}

export interface Transaksi {
  id: string
  kode: string
  userId: string
  listingId: string
  paketDipilih: TipeIklan
  nominal: number
  status: StatusTransaksi
  metode: MetodePembayaran
  buktiTransfer?: string | null
  catatan?: string | null
  bankTujuan?: string | null
  namaRekening?: string | null
  approvedAt?: Date | null
  approvedBy?: string | null
  rejectedAt?: Date | null
  rejectedReason?: string | null
  expiredAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}