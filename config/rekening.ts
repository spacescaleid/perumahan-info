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
    nomorRekening: "1320018189150",
    atasNama: "PT Waluya",
  },
]

export const WHATSAPP_ADMIN = "6281196606470"
export const EMAIL_ADMIN = "corporate@waluya.co.id"