export function formatNomorWA(nomor: string): string {
  let cleaned = nomor.replace(/[^0-9]/g, "")

  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1)
  } else if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned
  }

  return cleaned
}

export function validasiNomorWA(nomor: string): boolean {
  const cleaned = nomor.replace(/[^0-9]/g, "")
  if (cleaned.length < 10 || cleaned.length > 15) return false
  if (!cleaned.startsWith("0") && !cleaned.startsWith("8") && !cleaned.startsWith("62")) {
    return false
  }
  return true
}

interface GenerateWALinkParams {
  nomor: string
  judulListing: string
  kota: string
  provinsi: string
  harga: string
  slug?: string
}

export function generateWALink({
  nomor,
  judulListing,
  kota,
  provinsi,
  harga,
  slug,
}: GenerateWALinkParams): string {
  const nomorFormatted = formatNomorWA(nomor)

  const linkListing = slug 
    ? `\nhttps://perumahan.info/rumah/${slug}` 
    : ""

  const pesan = `Halo, saya tertarik dengan properti berikut:

 ${judulListing}
 ${kota}, ${provinsi}
 ${harga}
${linkListing}

Apakah masih tersedia? Saya ingin tahu lebih lanjut.

(Dikirim melalui perumahan.info)`

  const pesanEncoded = encodeURIComponent(pesan)
  return `https://wa.me/${nomorFormatted}?text=${pesanEncoded}`
}