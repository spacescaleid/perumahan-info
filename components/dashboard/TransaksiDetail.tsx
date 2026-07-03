"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import {
  Copy,
  Check,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Upload,
  Loader2,
  ExternalLink,
  Shield,
} from "lucide-react"
import { formatRupiah } from "@/lib/formatRupiah"
import { formatTanggal } from "@/lib/utils"
import { STATUS_TRANSAKSI_LABEL, formatCountdown } from "@/lib/transaksi"
import { DAFTAR_REKENING, WHATSAPP_ADMIN } from "@/config/rekening"
import { uploadFoto } from "@/lib/supabase"
import { ImageUpload } from "@/components/ui-custom/ImageUpload"
import { ConfirmDialog } from "@/components/ui-custom/ConfirmDialog"
import { cn } from "@/lib/utils"

interface TransaksiDetailProps {
  transaksi: any
}

export function TransaksiDetail({ transaksi }: TransaksiDetailProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const [copied, setCopied] = useState<string | null>(null)
  const [countdown, setCountdown] = useState("")
  const [buktiTransfer, setBuktiTransfer] = useState<string[]>(
    transaksi.buktiTransfer ? [transaksi.buktiTransfer] : []
  )
  const [bankTujuan, setBankTujuan] = useState("")
  const [namaRekening, setNamaRekening] = useState("")
  const [catatan, setCatatan] = useState("")
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [openCancel, setOpenCancel] = useState(false)
  const [loadingCancel, setLoadingCancel] = useState(false)

  const status = STATUS_TRANSAKSI_LABEL[transaksi.status]

  useEffect(() => {
    if (transaksi.status !== "PENDING") return

    const updateCountdown = () => {
      setCountdown(formatCountdown(transaksi.expiredAt))
    }
    updateCountdown()
    const interval = setInterval(updateCountdown, 60000)
    return () => clearInterval(interval)
  }, [transaksi.status, transaksi.expiredAt])

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error(err)
    }
  }

  const handleUploadBukti = async (file: File) => {
    if (!session?.user?.id) return { url: null, error: "Login dulu" }
    return uploadFoto(file, session.user.id)
  }

  const handleSubmit = async () => {
    if (buktiTransfer.length === 0) {
      setError("Upload bukti transfer dulu")
      return
    }
    if (!bankTujuan) {
      setError("Pilih bank tujuan transfer")
      return
    }
    if (!namaRekening || namaRekening.trim().length < 3) {
      setError("Masukkan nama pengirim")
      return
    }

    setUploading(true)
    setError("")

    try {
      const response = await fetch(
        `/api/transaksi/${transaksi.id}/bukti`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buktiTransfer: buktiTransfer[0],
            bankTujuan,
            namaRekening,
            catatan,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal upload bukti")
        setUploading(false)
        return
      }

      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
      setUploading(false)
    }
  }

  const handleCancel = async () => {
    setLoadingCancel(true)
    try {
      const response = await fetch(`/api/transaksi/${transaksi.id}`, {
        method: "DELETE",
      })
      const result = await response.json()
      if (result.success) {
        router.push("/dashboard/transaksi")
      } else {
        setError(result.error || "Gagal batalkan")
        setLoadingCancel(false)
        setOpenCancel(false)
      }
    } catch (err) {
      setError("Terjadi kesalahan")
      setLoadingCancel(false)
      setOpenCancel(false)
    }
  }

  const StatusIcon =
    transaksi.status === "SUKSES"
      ? CheckCircle2
      : transaksi.status === "GAGAL"
      ? XCircle
      : Clock

  return (
    <div className="space-y-4">
      {/* Header status */}
      <div className={cn("rounded-lg border p-4", status?.color)}>
        <div className="flex items-start gap-3">
          <StatusIcon className="w-6 h-6 shrink-0" />
          <div className="flex-1">
            <div className="font-bold text-lg">{status?.label}</div>
            <div className="text-sm mt-0.5">{status?.description}</div>
            {transaksi.status === "PENDING" && countdown && (
              <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
                <Clock className="w-3.5 h-3.5" />
                Batas waktu: {countdown} lagi
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info transaksi */}
      <div className="bg-white rounded-lg border border-warm-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Detail Transaksi</h2>
          <span className="font-mono text-xs font-semibold text-gray-500">
            {transaksi.kode}
          </span>
        </div>

        <div className="space-y-2.5">
          <InfoRow label="Listing">
            <Link
              href={`/rumah/${transaksi.listing.slug}`}
              target="_blank"
              className="text-forest hover:underline flex items-center gap-1"
            >
              {transaksi.listing.judul}
              <ExternalLink className="w-3 h-3" />
            </Link>
          </InfoRow>
          <InfoRow label="Paket">
            <span className="font-semibold">
              {transaksi.paketDipilih === "PREMIUM" ? "Premium" : "Unggulan"}
            </span>
          </InfoRow>
          <InfoRow label="Total Bayar">
            <span className="font-bold text-forest text-lg">
              {formatRupiah(transaksi.nominal)}
            </span>
          </InfoRow>
          <InfoRow label="Tanggal Order">
            <span>{formatTanggal(transaksi.createdAt)}</span>
          </InfoRow>
          {transaksi.approvedAt && (
            <InfoRow label="Tanggal Disetujui">
              <span>{formatTanggal(transaksi.approvedAt)}</span>
            </InfoRow>
          )}
          {transaksi.rejectedAt && (
            <>
              <InfoRow label="Tanggal Ditolak">
                <span>{formatTanggal(transaksi.rejectedAt)}</span>
              </InfoRow>
              {transaksi.rejectedReason && (
                <InfoRow label="Alasan Ditolak">
                  <span className="text-red-600">
                    {transaksi.rejectedReason}
                  </span>
                </InfoRow>
              )}
            </>
          )}
        </div>
      </div>

      {/* Instruksi Transfer */}
      {transaksi.status === "PENDING" && (
        <>
          <div className="bg-white rounded-lg border border-warm-border p-5">
            <h2 className="font-bold text-gray-900 mb-3">
              Transfer ke salah satu rekening berikut:
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Nominal transfer:{" "}
              <span className="font-bold text-forest">
                {formatRupiah(transaksi.nominal)}
              </span>
              <button
                onClick={() =>
                  handleCopy(transaksi.nominal.toString(), "nominal")
                }
                className="ml-2 inline-flex items-center gap-1 text-xs text-forest hover:underline"
              >
                {copied === "nominal" ? (
                  <>
                    <Check className="w-3 h-3" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Salin nominal
                  </>
                )}
              </button>
            </p>

            <div className="space-y-2.5">
              {DAFTAR_REKENING.map((rek) => (
                <div
                  key={rek.id}
                  className="p-3 rounded-lg border border-warm-border bg-warm-sand/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900">
                        {rek.bank}
                      </div>
                      <div className="font-mono text-lg font-bold text-forest mt-0.5">
                        {rek.nomorRekening}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        a.n. {rek.atasNama}
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopy(rek.nomorRekening, rek.id)}
                      className="p-2 rounded-md hover:bg-white text-gray-500 shrink-0"
                    >
                      {copied === rek.id ? (
                        <Check className="w-4 h-4 text-forest" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 mt-4">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p className="text-xs">
                Transfer <strong>tepat sesuai nominal</strong>. Kalau berbeda, verifikasi bisa terhambat. Simpan bukti transfer untuk di-upload.
              </p>
            </div>
          </div>

          {/* Form Upload Bukti */}
          <div className="bg-white rounded-lg border border-warm-border p-5">
            <h2 className="font-bold text-gray-900 mb-1">
              Upload Bukti Transfer
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Setelah transfer, upload bukti dan admin akan verifikasi dalam 1x24 jam.
            </p>

            {error && (
              <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Screenshot Bukti Transfer <span className="text-red-500">*</span>
                </label>
                <ImageUpload
                  value={buktiTransfer}
                  onChange={setBuktiTransfer}
                  maxFiles={1}
                  onUpload={handleUploadBukti}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Transfer dari Bank <span className="text-red-500">*</span>
                </label>
                <select
                  value={bankTujuan}
                  onChange={(e) => setBankTujuan(e.target.value)}
                  disabled={uploading}
                  className="w-full px-3 py-2.5 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:ring-1 focus:border-forest focus:ring-forest"
                >
                  <option value="">Pilih bank tujuan transfer</option>
                  {DAFTAR_REKENING.map((rek) => (
                    <option key={rek.id} value={rek.bank}>
                      {rek.bank}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Pilih ke bank mana kamu transfer
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Nama Pengirim <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={namaRekening}
                  onChange={(e) => setNamaRekening(e.target.value)}
                  placeholder="Nama sesuai rekening pengirim"
                  disabled={uploading}
                  className="w-full px-3 py-2.5 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:ring-1 focus:border-forest focus:ring-forest"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Untuk mempermudah verifikasi admin
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Catatan (Opsional)
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tambahan info kalau perlu"
                  rows={2}
                  disabled={uploading}
                  className="w-full px-3 py-2.5 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:ring-1 focus:border-forest focus:ring-forest"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setOpenCancel(true)}
                  disabled={uploading}
                  className="px-4 py-2.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 font-medium text-sm"
                >
                  Batalkan
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={uploading || buktiTransfer.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Kirim Bukti Transfer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bukti transfer sudah diupload */}
      {transaksi.buktiTransfer && transaksi.status !== "PENDING" && (
        <div className="bg-white rounded-lg border border-warm-border p-5">
          <h2 className="font-bold text-gray-900 mb-3">Bukti Transfer</h2>
          <div className="space-y-2 mb-4 text-sm">
            <InfoRow label="Bank Tujuan">
              <span>{transaksi.bankTujuan}</span>
            </InfoRow>
            <InfoRow label="Nama Pengirim">
              <span>{transaksi.namaRekening}</span>
            </InfoRow>
            {transaksi.catatan && (
              <InfoRow label="Catatan">
                <span>{transaksi.catatan}</span>
              </InfoRow>
            )}
          </div>
          <div className="relative aspect-video max-w-md rounded-lg overflow-hidden border border-warm-border">
            <Image
              src={transaksi.buktiTransfer}
              alt="Bukti transfer"
              fill
              sizes="500px"
              className="object-contain bg-warm-sand"
            />
          </div>
        </div>
      )}

      {/* Butuh bantuan */}
      <div className="bg-forest-light border border-forest rounded-lg p-4 text-sm text-forest-dark">
        <p className="font-semibold mb-1">Butuh bantuan?</p>
        <p>
          Hubungi admin via WhatsApp untuk pertanyaan atau kendala:{" "}
          <a
            href={`https://wa.me/${WHATSAPP_ADMIN}?text=Halo,%20saya%20butuh%20bantuan%20untuk%20transaksi%20${transaksi.kode}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline"
          >
            +62 812-3456-7890
          </a>
        </p>
      </div>

      {/* Admin Actions */}
      {session?.user?.role === "ADMIN" && transaksi.status === "PROSES" && (
        <AdminActions transaksiId={transaksi.id} />
      )}

      {/* Cancel dialog */}
      <ConfirmDialog
        open={openCancel}
        onClose={() => setOpenCancel(false)}
        onConfirm={handleCancel}
        title="Batalkan Transaksi?"
        description="Transaksi ini akan dihapus. Kamu bisa membuat transaksi baru kapan saja."
        confirmText="Ya, Batalkan"
        cancelText="Tidak"
        variant="danger"
        loading={loadingCancel}
      />
    </div>
  )
}

function InfoRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between text-sm border-b border-warm-border pb-2 last:border-0 last:pb-0">
      <span className="text-gray-600">{label}</span>
      <div className="text-right text-gray-900">{children}</div>
    </div>
  )
}

function AdminActions({ transaksiId }: { transaksiId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [action, setAction] = useState<"approve" | "reject" | null>(null)
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  const handleAction = async (act: "approve" | "reject") => {
    if (act === "reject" && !reason.trim()) {
      setError("Alasan penolakan wajib diisi")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/transaksi/${transaksiId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: act, reason }),
      })
      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || "Gagal memproses")
        setLoading(false)
        return
      }

      router.refresh()
      router.push("/admin/transaksi")
    } catch (err) {
      setError("Terjadi kesalahan")
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border-2 border-red-200 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Shield className="w-5 h-5 text-red-600" />
        <h2 className="font-bold text-red-700">Aksi Admin</h2>
      </div>
      <p className="text-sm text-gray-600 mb-4">
        Verifikasi bukti transfer, lalu approve atau reject transaksi ini.
      </p>

      {error && (
        <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {action === "reject" && (
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">
            Alasan Penolakan
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Contoh: Nominal transfer tidak sesuai, bukti tidak jelas, dll"
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-warm-border text-sm focus:outline-none focus:ring-1 focus:border-red-500 focus:ring-red-500"
          />
        </div>
      )}

      <div className="flex gap-2">
        {action === "reject" ? (
          <>
            <button
              onClick={() => {
                setAction(null)
                setReason("")
                setError("")
              }}
              disabled={loading}
              className="px-4 py-2 rounded-lg border border-warm-border hover:bg-warm-sand text-gray-900 font-medium text-sm"
            >
              Batal
            </button>
            <button
              onClick={() => handleAction("reject")}
              disabled={loading || !reason.trim()}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menolak...
                </>
              ) : (
                "Konfirmasi Tolak"
              )}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setAction("reject")}
              disabled={loading}
              className="px-4 py-2.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-sm"
            >
              Tolak
            </button>
            <button
              onClick={() => handleAction("approve")}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyetujui...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Setujui & Upgrade Listing
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  )
}