"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  AlertCircle,
  Loader2,
  Sparkles,
  Star,
  Home as HomeIcon,
  CreditCard,
  ArrowRight,
} from "lucide-react"
import { ImageUpload } from "@/components/ui-custom/ImageUpload"
import { PROVINSI_INDONESIA, TIPE_SERTIFIKAT } from "@/config/provinsi"
import { DAFTAR_PAKET } from "@/config/paket"
import { validasiListing } from "@/lib/validations"
import { formatHargaInput, parseRupiah } from "@/lib/formatRupiah"
import { uploadFoto } from "@/lib/supabase"
import { UpgradeMenu } from "@/components/dashboard/UpgradeMenu"
import { cn } from "@/lib/utils"

const TIPE_PROPERTI = [
  { value: "RUMAH", label: "Rumah" },
  { value: "APARTEMEN", label: "Apartemen" },
  { value: "RUKO", label: "Ruko" },
  { value: "TANAH", label: "Tanah" },
]

const TIPE_TRANSAKSI = [
  { value: "DIJUAL", label: "Dijual" },
  { value: "DISEWA", label: "Disewa" },
]

const KONDISI = [
  { value: "BARU", label: "Baru" },
  { value: "BEKAS", label: "Bekas" },
]

interface ListingFormProps {
  mode?: "create" | "edit"
  initialData?: any
}

export function ListingForm({ mode = "create", initialData }: ListingFormProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isCreateMode = mode === "create"

  const [paketPilihan, setPaketPilihan] = useState<string>(
    isCreateMode ? "GRATIS" : (initialData?.tipeIklan || "GRATIS")
  )

  const [formData, setFormData] = useState({
    judul: initialData?.judul || "",
    deskripsi: initialData?.deskripsi || "",
    harga: initialData?.harga?.toString() || "",
    tipeTransaksi: initialData?.tipeTransaksi || "DIJUAL",
    tipeProperti: initialData?.tipeProperti || "RUMAH",
    provinsi: initialData?.provinsi || "",
    kota: initialData?.kota || "",
    kecamatan: initialData?.kecamatan || "",
    alamat: initialData?.alamat || "",
    luasTanah: initialData?.luasTanah?.toString() || "",
    luasBangunan: initialData?.luasBangunan?.toString() || "",
    kamarTidur: initialData?.kamarTidur?.toString() || "",
    kamarMandi: initialData?.kamarMandi?.toString() || "",
    garasi: initialData?.garasi?.toString() || "",
    kondisi: initialData?.kondisi || "",
    sertifikat: initialData?.sertifikat || "",
    tahunDibangun: initialData?.tahunDibangun?.toString() || "",
  })

  const [foto, setFoto] = useState<string[]>(initialData?.foto || [])

  const paketDipilih = DAFTAR_PAKET.find((p) => p.id === paketPilihan) ?? DAFTAR_PAKET[0]
  const maxFoto = paketDipilih?.maxFoto || 5
  const isBerbayar = paketPilihan !== "GRATIS"
  const bisaUpgradeEdit = !isCreateMode && paketPilihan !== "PREMIUM"

  const handleUploadFoto = async (file: File) => {
    if (!session?.user?.id) {
      return { url: null, error: "Kamu harus login dulu" }
    }
    return uploadFoto(file, session.user.id)
  }

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const dataToSubmit = {
      ...formData,
      tipeIklan: "GRATIS",
      harga: parseRupiah(formData.harga),
      luasTanah: parseInt(formData.luasTanah) || 0,
      luasBangunan: formData.luasBangunan ? parseInt(formData.luasBangunan) : undefined,
      kamarTidur: formData.kamarTidur ? parseInt(formData.kamarTidur) : undefined,
      kamarMandi: formData.kamarMandi ? parseInt(formData.kamarMandi) : undefined,
      garasi: formData.garasi ? parseInt(formData.garasi) : undefined,
      tahunDibangun: formData.tahunDibangun ? parseInt(formData.tahunDibangun) : undefined,
      foto,
    }

    const validation = validasiListing(dataToSubmit)
    if (!validation.valid) {
      setErrors(validation.errors)
      setErrorGlobal("Ada beberapa field yang perlu diperbaiki")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    setLoading(true)
    setErrorGlobal("")

    try {
      const url =
        mode === "edit"
          ? `/api/listings/${initialData?.id}`
          : "/api/listings"
      const method = mode === "edit" ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSubmit),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setErrorGlobal(result.error || "Gagal menyimpan listing. Coba lagi.")
        setLoading(false)
        return
      }

      if (isCreateMode && isBerbayar && result.data?.id) {
        router.push(
          `/dashboard/checkout/${result.data.id}/${paketPilihan}`
        )
        return
      }

      router.push("/dashboard/listing")
      router.refresh()
    } catch (error) {
      setErrorGlobal("Terjadi kesalahan jaringan. Coba lagi.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {errorGlobal && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{errorGlobal}</span>
        </div>
      )}

      {/* Section: Pilih Paket (Create Mode) */}
      {isCreateMode ? (
        <FormSection title="Pilih Paket Iklan" required>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DAFTAR_PAKET.map((paket) => {
              const isSelected = paketPilihan === paket.id
              const Icon =
                paket.id === "PREMIUM"
                  ? Star
                  : paket.id === "MENENGAH"
                  ? Sparkles
                  : HomeIcon

              return (
                <button
                  key={paket.id}
                  type="button"
                  onClick={() => setPaketPilihan(paket.id)}
                  className={cn(
                    "text-left p-4 rounded-lg border-2 transition-all relative",
                    isSelected
                      ? paket.id === "PREMIUM"
                        ? "border-premium-border bg-premium-bg"
                        : paket.id === "MENENGAH"
                        ? "border-menengah-border bg-menengah-bg"
                        : "border-forest bg-forest-light"
                      : "border-warm-border bg-white hover:border-gray-300"
                  )}
                >
                  {paket.highlighted && !isSelected && (
                    <div className="absolute -top-2 -right-2">
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-forest text-white text-[9px] font-bold uppercase tracking-wider shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" />
                        Populer
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-2">
                    <Icon
                      className={cn(
                        "w-5 h-5",
                        paket.id === "PREMIUM" && "text-premium-border",
                        paket.id === "MENENGAH" && "text-menengah-border",
                        paket.id === "GRATIS" && "text-forest"
                      )}
                    />
                    {isSelected && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-forest text-white px-1.5 py-0.5 rounded-sm">
                        Dipilih
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-gray-900">{paket.nama}</div>
                  <div
                    className={cn(
                      "text-sm font-semibold mt-0.5",
                      paket.id === "GRATIS"
                        ? "text-forest"
                        : paket.id === "PREMIUM"
                        ? "text-premium-text"
                        : "text-menengah-text"
                    )}
                  >
                    {paket.hargaLabel}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {paket.maxFoto} foto · {paket.durasiHari} hari
                  </div>
                </button>
              )
            })}
          </div>

          {isBerbayar && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
              <CreditCard className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold mb-0.5">
                  Kamu memilih paket {paketDipilih.nama} ({paketDipilih.hargaLabel})
                </p>
                <p className="text-blue-700">
                  Setelah klik tombol di bawah, listing kamu akan dibuat sebagai
                  <strong> Gratis dulu</strong>, lalu diarahkan ke halaman pembayaran.
                  Setelah admin verifikasi pembayaran, listing otomatis di-upgrade ke {paketDipilih.nama}.
                </p>
              </div>
            </div>
          )}
        </FormSection>
      ) : (
        // EDIT MODE
        <FormSection title="Paket Iklan Saat Ini">
          <div className="flex items-center gap-3 p-4 rounded-lg border border-warm-border bg-warm-sand/40">
            {paketPilihan === "PREMIUM" && (
              <Star className="w-6 h-6 text-premium-border" fill="currentColor" />
            )}
            {paketPilihan === "MENENGAH" && (
              <Sparkles className="w-6 h-6 text-menengah-border" />
            )}
            {paketPilihan === "GRATIS" && (
              <HomeIcon className="w-6 h-6 text-forest" />
            )}
            <div className="flex-1">
              <div className="font-bold text-gray-900">
                Paket {paketDipilih?.nama}
              </div>
              <div className="text-xs text-gray-500">
                {paketDipilih?.maxFoto} foto · {paketDipilih?.durasiHari} hari
              </div>
            </div>
            {bisaUpgradeEdit && (
              <UpgradeMenu
                listingId={initialData?.id}
                currentTipe={paketPilihan}
                variant="button"
              />
            )}
            {paketPilihan === "PREMIUM" && (
              <span className="text-xs text-premium-text font-semibold">
                ⭐ Paket Tertinggi
              </span>
            )}
          </div>
        </FormSection>
      )}

      {/* Foto Properti */}
      <FormSection
        title="Foto Properti"
        required
        error={errors.foto}
        hint={`Upload minimal 1 foto, maksimal ${maxFoto} foto`}
      >
        <ImageUpload
          value={foto}
          onChange={setFoto}
          maxFiles={maxFoto}
          onUpload={handleUploadFoto}
        />
      </FormSection>

      {/* Info Dasar */}
      <FormSection title="Informasi Dasar">
        <div className="space-y-4">
          <FormField
            label="Judul Iklan"
            required
            error={errors.judul}
            hint="Contoh: Rumah 2 Lantai Modern di Cibubur, Depok"
          >
            <input
              type="text"
              value={formData.judul}
              onChange={(e) => handleChange("judul", e.target.value)}
              placeholder="Judul yang menarik dan deskriptif"
              className={inputClass(!!errors.judul)}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Tipe Iklan" required>
              <select
                value={formData.tipeTransaksi}
                onChange={(e) => handleChange("tipeTransaksi", e.target.value)}
                className={inputClass(false)}
              >
                {TIPE_TRANSAKSI.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Tipe Properti" required>
              <select
                value={formData.tipeProperti}
                onChange={(e) => handleChange("tipeProperti", e.target.value)}
                className={inputClass(false)}
              >
                {TIPE_PROPERTI.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField
            label="Harga"
            required
            error={errors.harga}
            hint="Masukkan angka saja, format Rupiah otomatis"
          >
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-semibold">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={formData.harga ? formatHargaInput(formData.harga) : ""}
                onChange={(e) =>
                  handleChange("harga", parseRupiah(e.target.value).toString())
                }
                placeholder="450.000.000"
                className={cn(inputClass(!!errors.harga), "pl-10")}
              />
            </div>
          </FormField>
        </div>
      </FormSection>

      {/* Lokasi */}
      <FormSection title="Lokasi Properti">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Provinsi" required error={errors.provinsi}>
              <select
                value={formData.provinsi}
                onChange={(e) => handleChange("provinsi", e.target.value)}
                className={inputClass(!!errors.provinsi)}
              >
                <option value="">Pilih Provinsi</option>
                {PROVINSI_INDONESIA.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Kota / Kabupaten" required error={errors.kota}>
              <input
                type="text"
                value={formData.kota}
                onChange={(e) => handleChange("kota", e.target.value)}
                placeholder="Contoh: Depok"
                className={inputClass(!!errors.kota)}
              />
            </FormField>
          </div>

          <FormField label="Kecamatan">
            <input
              type="text"
              value={formData.kecamatan}
              onChange={(e) => handleChange("kecamatan", e.target.value)}
              placeholder="Contoh: Cimanggis"
              className={inputClass(false)}
            />
          </FormField>

          <FormField label="Alamat Lengkap" required error={errors.alamat}>
            <textarea
              value={formData.alamat}
              onChange={(e) => handleChange("alamat", e.target.value)}
              placeholder="Nama jalan, nomor, blok, dll"
              rows={2}
              className={inputClass(!!errors.alamat)}
            />
          </FormField>
        </div>
      </FormSection>

      {/* Spesifikasi */}
      <FormSection title="Spesifikasi Properti">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Luas Tanah (m²)" required error={errors.luasTanah}>
              <input
                type="number"
                min="0"
                value={formData.luasTanah}
                onChange={(e) => handleChange("luasTanah", e.target.value)}
                placeholder="120"
                className={inputClass(!!errors.luasTanah)}
              />
            </FormField>

            <FormField label="Luas Bangunan (m²)">
              <input
                type="number"
                min="0"
                value={formData.luasBangunan}
                onChange={(e) => handleChange("luasBangunan", e.target.value)}
                placeholder="90"
                className={inputClass(false)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Kamar Tidur">
              <input
                type="number"
                min="0"
                value={formData.kamarTidur}
                onChange={(e) => handleChange("kamarTidur", e.target.value)}
                placeholder="3"
                className={inputClass(false)}
              />
            </FormField>

            <FormField label="Kamar Mandi">
              <input
                type="number"
                min="0"
                value={formData.kamarMandi}
                onChange={(e) => handleChange("kamarMandi", e.target.value)}
                placeholder="2"
                className={inputClass(false)}
              />
            </FormField>

            <FormField label="Garasi">
              <input
                type="number"
                min="0"
                value={formData.garasi}
                onChange={(e) => handleChange("garasi", e.target.value)}
                placeholder="1"
                className={inputClass(false)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Kondisi">
              <select
                value={formData.kondisi}
                onChange={(e) => handleChange("kondisi", e.target.value)}
                className={inputClass(false)}
              >
                <option value="">Pilih</option>
                {KONDISI.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Sertifikat">
              <select
                value={formData.sertifikat}
                onChange={(e) => handleChange("sertifikat", e.target.value)}
                className={inputClass(false)}
              >
                <option value="">Pilih</option>
                {TIPE_SERTIFIKAT.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Tahun Dibangun">
              <input
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={formData.tahunDibangun}
                onChange={(e) => handleChange("tahunDibangun", e.target.value)}
                placeholder="2024"
                className={inputClass(false)}
              />
            </FormField>
          </div>
        </div>
      </FormSection>

      {/* Deskripsi */}
      <FormSection title="Deskripsi Lengkap">
        <FormField
          label="Deskripsi"
          required
          error={errors.deskripsi}
          hint="Minimal 50 karakter. Jelaskan fasilitas, kondisi, akses lokasi, dan hal lain yang bisa jadi nilai tambah."
        >
          <textarea
            value={formData.deskripsi}
            onChange={(e) => handleChange("deskripsi", e.target.value)}
            placeholder={`Contoh:\n\nRumah 2 lantai bangunan tahun 2024, siap huni.\n\nFasilitas:\n- 3 kamar tidur\n- 2 kamar mandi\n- Kitchen set include\n\nLokasi strategis...`}
            rows={8}
            className={inputClass(!!errors.deskripsi)}
          />
          <div className="text-xs text-gray-500 text-right mt-1">
            {formData.deskripsi.length} karakter
          </div>
        </FormField>
      </FormSection>

      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-warm-border">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={loading}
          className="px-6 py-2.5 rounded-lg border border-warm-border hover:bg-warm-sand text-gray-900 font-medium text-sm order-2 sm:order-1"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed order-1 sm:order-2",
            isCreateMode && isBerbayar
              ? paketPilihan === "PREMIUM"
                ? "bg-premium-border hover:brightness-95"
                : "bg-menengah-border hover:brightness-95"
              : "bg-forest hover:bg-forest-dark"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {isCreateMode && isBerbayar ? "Memproses..." : "Menyimpan..."}
            </>
          ) : mode === "edit" ? (
            "Simpan Perubahan"
          ) : isBerbayar ? (
            <>
              <CreditCard className="w-4 h-4" />
              Buat & Lanjut ke Pembayaran ({paketDipilih.hargaLabel})
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            "Publikasikan Iklan Gratis"
          )}
        </button>
      </div>
    </form>
  )
}

function FormSection({
  title,
  required,
  children,
  error,
  hint,
}: {
  title: string
  required?: boolean
  children: React.ReactNode
  error?: string
  hint?: string
}) {
  return (
    <div className="bg-white rounded-lg border border-warm-border p-5">
      <h2 className="font-bold text-gray-900 mb-1">
        {title}
        {required && <span className="text-red-500 ml-1">*</span>}
      </h2>
      {hint && !error && (
        <p className="text-xs text-gray-500 mb-4">{hint}</p>
      )}
      {error && <p className="text-xs text-red-600 mb-4">{error}</p>}
      {!hint && !error && <div className="mb-4" />}
      {children}
    </div>
  )
}

function FormField({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-900 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-gray-500 mt-1">{hint}</p>
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}

function inputClass(hasError: boolean): string {
  return cn(
    "w-full px-3 py-2.5 rounded-lg border bg-white text-sm",
    "focus:outline-none focus:ring-1 transition-colors",
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
      : "border-warm-border focus:border-forest focus:ring-forest"
  )
}