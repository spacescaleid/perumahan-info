export function generateKodeTransaksi(): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const random = Math.floor(Math.random() * 9000) + 1000
  return `INV-${yyyy}${mm}${dd}-${random}`
}

export function getExpiredTransaksi(hours: number = 24): Date {
  const date = new Date()
  date.setHours(date.getHours() + hours)
  return date
}

export function isTransaksiExpired(expiredAt: Date | string): boolean {
  return new Date() > new Date(expiredAt)
}

export function formatCountdown(expiredAt: Date | string): string {
  const now = new Date().getTime()
  const target = new Date(expiredAt).getTime()
  const diff = target - now

  if (diff <= 0) return "Sudah kedaluwarsa"

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) return `${hours} jam ${minutes} menit`
  return `${minutes} menit`
}

export const STATUS_TRANSAKSI_LABEL: Record<
  string,
  { label: string; color: string; description: string }
> = {
  PENDING: {
    label: "Menunggu Pembayaran",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Silakan transfer dan upload bukti pembayaran",
  },
  PROSES: {
    label: "Sedang Diproses",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Admin sedang memverifikasi pembayaran kamu",
  },
  SUKSES: {
    label: "Berhasil",
    color: "bg-forest-light text-forest border-forest",
    description: "Pembayaran sukses, listing sudah di-upgrade",
  },
  GAGAL: {
    label: "Ditolak",
    color: "bg-red-100 text-red-800 border-red-200",
    description: "Pembayaran ditolak admin",
  },
  EXPIRED: {
    label: "Kedaluwarsa",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    description: "Melewati batas waktu pembayaran",
  },
}