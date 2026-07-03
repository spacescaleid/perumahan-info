export function formatRupiah(angka: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka)
}

export function formatRupiahSingkat(angka: number): string {
  if (angka >= 1_000_000_000) {
    const nilai = angka / 1_000_000_000
    const formatted = nilai % 1 === 0 
      ? nilai.toFixed(0) 
      : nilai.toFixed(1).replace(".", ",")
    return `Rp ${formatted} Miliar`
  }
  if (angka >= 1_000_000) {
    return `Rp ${Math.floor(angka / 1_000_000)} Juta`
  }
  if (angka >= 1_000) {
    return `Rp ${Math.floor(angka / 1_000)} Ribu`
  }
  return formatRupiah(angka)
}

export function parseRupiah(text: string): number {
  const cleaned = text.replace(/[^0-9]/g, "")
  return parseInt(cleaned, 10) || 0
}

export function formatAngka(angka: number): string {
  return new Intl.NumberFormat("id-ID").format(angka)
}

export function formatHargaInput(text: string): string {
  const angka = parseRupiah(text)
  if (angka === 0) return ""
  return formatAngka(angka)
}