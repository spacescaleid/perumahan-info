export interface RekeningTujuan {
  id: string
  bank: string
  nomorRekening: string
  atasNama: string
  logo?: string
}

export const DAFTAR_REKENING: RekeningTujuan[] = [
  {
    id: "bca",
    bank: "BCA",
    nomorRekening: "1234567890",
    atasNama: "PT PERUMAHAN INFO",
  },
  {
    id: "mandiri",
    bank: "Mandiri",
    nomorRekening: "9876543210",
    atasNama: "PT PERUMAHAN INFO",
  },
  {
    id: "bri",
    bank: "BRI",
    nomorRekening: "5555666677",
    atasNama: "PT PERUMAHAN INFO",
  },
]

export const WHATSAPP_ADMIN = "6281234567890"
export const EMAIL_ADMIN = "admin@perumahan.info"