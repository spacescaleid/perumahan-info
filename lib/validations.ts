export interface ValidationResult {
  valid: boolean
  errors: Record<string, string>
}

export function validasiRegister(data: {
  nama: string
  email: string
  password: string
  whatsapp: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  if (!data.nama || data.nama.trim().length < 3) {
    errors.nama = "Nama minimal 3 karakter"
  }

  if (!data.email) {
    errors.email = "Email wajib diisi"
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Format email tidak valid"
  }

  if (!data.password) {
    errors.password = "Password wajib diisi"
  } else if (data.password.length < 8) {
    errors.password = "Password minimal 8 karakter"
  }

  const waCleaned = data.whatsapp.replace(/[^0-9]/g, "")
  if (!data.whatsapp) {
    errors.whatsapp = "Nomor WhatsApp wajib diisi"
  } else if (waCleaned.length < 10 || waCleaned.length > 15) {
    errors.whatsapp = "Nomor WhatsApp tidak valid"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validasiLogin(data: {
  email: string
  password: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  if (!data.email) errors.email = "Email wajib diisi"
  if (!data.password) errors.password = "Password wajib diisi"

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validasiUpdateProfil(data: {
  nama: string
  whatsapp: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  if (!data.nama || data.nama.trim().length < 3) {
    errors.nama = "Nama minimal 3 karakter"
  }

  const waCleaned = data.whatsapp.replace(/[^0-9]/g, "")
  if (!data.whatsapp) {
    errors.whatsapp = "Nomor WhatsApp wajib diisi"
  } else if (waCleaned.length < 10 || waCleaned.length > 15) {
    errors.whatsapp = "Nomor WhatsApp tidak valid"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validasiGantiPassword(data: {
  passwordLama: string
  passwordBaru: string
  konfirmasiPassword: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  if (!data.passwordLama) {
    errors.passwordLama = "Password lama wajib diisi"
  }

  if (!data.passwordBaru) {
    errors.passwordBaru = "Password baru wajib diisi"
  } else if (data.passwordBaru.length < 8) {
    errors.passwordBaru = "Password baru minimal 8 karakter"
  }

  if (!data.konfirmasiPassword) {
    errors.konfirmasiPassword = "Konfirmasi password wajib diisi"
  } else if (data.passwordBaru !== data.konfirmasiPassword) {
    errors.konfirmasiPassword = "Konfirmasi password tidak cocok"
  }

  if (data.passwordLama === data.passwordBaru && data.passwordLama) {
    errors.passwordBaru = "Password baru harus berbeda dari password lama"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export interface ListingInput {
  judul: string
  deskripsi: string
  harga: number
  tipeTransaksi: string
  tipeProperti: string
  provinsi: string
  kota: string
  kecamatan?: string
  alamat: string
  luasTanah: number
  luasBangunan?: number
  kamarTidur?: number
  kamarMandi?: number
  garasi?: number
  kondisi?: string
  sertifikat?: string
  tahunDibangun?: number
  foto: string[]
  tipeIklan: string
}

export function validasiListing(data: Partial<ListingInput>): ValidationResult {
  const errors: Record<string, string> = {}

  if (!data.judul || data.judul.trim().length < 10) {
    errors.judul = "Judul minimal 10 karakter"
  }

  if (!data.deskripsi || data.deskripsi.trim().length < 50) {
    errors.deskripsi = "Deskripsi minimal 50 karakter"
  }

  if (!data.harga || data.harga <= 0) {
    errors.harga = "Harga wajib diisi dengan angka valid"
  }

  if (!data.provinsi) errors.provinsi = "Provinsi wajib diisi"
  if (!data.kota) errors.kota = "Kota wajib diisi"
  if (!data.alamat) errors.alamat = "Alamat wajib diisi"

  if (!data.luasTanah || data.luasTanah <= 0) {
    errors.luasTanah = "Luas tanah wajib diisi"
  }

  if (!data.foto || data.foto.length === 0) {
    errors.foto = "Minimal 1 foto wajib diupload"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}