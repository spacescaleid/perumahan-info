"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SlidersHorizontal, X, RotateCcw } from "lucide-react"
import { PROVINSI_INDONESIA } from "@/config/provinsi"
import { formatHargaInput, parseRupiah } from "@/lib/formatRupiah"
import { cn } from "@/lib/utils"

const TIPE_PROPERTI = [
  { value: "", label: "Semua" },
  { value: "RUMAH", label: "Rumah" },
  { value: "APARTEMEN", label: "Apartemen" },
  { value: "RUKO", label: "Ruko" },
  { value: "TANAH", label: "Tanah" },
]

const TIPE_TRANSAKSI = [
  { value: "", label: "Semua" },
  { value: "DIJUAL", label: "Dijual" },
  { value: "DISEWA", label: "Disewa" },
]

const KAMAR_OPSI = [
  { value: "", label: "Semua" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4+" },
]

export function SearchFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const [filters, setFilters] = useState({
    lokasi: searchParams.get("lokasi") || "",
    tipeProperti: searchParams.get("tipeProperti") || "",
    tipeTransaksi: searchParams.get("tipeTransaksi") || "",
    hargaMin: searchParams.get("hargaMin") || "",
    hargaMax: searchParams.get("hargaMax") || "",
    kamarTidur: searchParams.get("kamarTidur") || "",
  })

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const handleApply = () => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    router.push(`/cari?${params.toString()}`)
    setOpen(false)
  }

  const handleReset = () => {
    setFilters({
      lokasi: "",
      tipeProperti: "",
      tipeTransaksi: "",
      hargaMin: "",
      hargaMax: "",
      kamarTidur: "",
    })
    router.push("/cari")
    setOpen(false)
  }

  const activeCount = Object.values(filters).filter(Boolean).length

  return (
    <>
      {/* Tombol trigger */}
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-warm-border bg-white hover:bg-warm-sand transition-colors text-sm font-medium"
      >
        <SlidersHorizontal className="w-4 h-4" />
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-forest text-white text-[10px] font-bold flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </button>

      {/* Panel filter */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white h-full overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-warm-border px-5 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Filter Pencarian</h2>
              <button
                onClick={() => setOpen(false)}
                aria-label="Tutup filter"
                className="p-1.5 rounded-md hover:bg-warm-sand"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 p-5 space-y-5">
              {/* Lokasi */}
              <FilterGroup label="Lokasi (Provinsi)">
                <select
                  value={filters.lokasi}
                  onChange={(e) =>
                    setFilters({ ...filters, lokasi: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-warm-border bg-white text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
                >
                  <option value="">Semua Provinsi</option>
                  {PROVINSI_INDONESIA.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </FilterGroup>

              {/* Tipe Transaksi */}
              <FilterGroup label="Tipe Iklan">
                <div className="grid grid-cols-3 gap-2">
                  {TIPE_TRANSAKSI.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() =>
                        setFilters({ ...filters, tipeTransaksi: opt.value })
                      }
                      className={cn(
                        "px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                        filters.tipeTransaksi === opt.value
                          ? "bg-forest text-white border-forest"
                          : "bg-white text-gray-700 border-warm-border hover:bg-warm-sand"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </FilterGroup>

              {/* Tipe Properti */}
              <FilterGroup label="Tipe Properti">
                <div className="grid grid-cols-3 gap-2">
                  {TIPE_PROPERTI.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() =>
                        setFilters({ ...filters, tipeProperti: opt.value })
                      }
                      className={cn(
                        "px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                        filters.tipeProperti === opt.value
                          ? "bg-forest text-white border-forest"
                          : "bg-white text-gray-700 border-warm-border hover:bg-warm-sand"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </FilterGroup>

              {/* Range Harga */}
              <FilterGroup label="Rentang Harga (Rp)">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">
                      Minimum
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={
                        filters.hargaMin
                          ? formatHargaInput(filters.hargaMin)
                          : ""
                      }
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          hargaMin: parseRupiah(e.target.value).toString(),
                        })
                      }
                      placeholder="0"
                      className="w-full px-3 py-2.5 rounded-lg border border-warm-border text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">
                      Maksimum
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={
                        filters.hargaMax
                          ? formatHargaInput(filters.hargaMax)
                          : ""
                      }
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          hargaMax: parseRupiah(e.target.value).toString(),
                        })
                      }
                      placeholder="Tak terbatas"
                      className="w-full px-3 py-2.5 rounded-lg border border-warm-border text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
                    />
                  </div>
                </div>
              </FilterGroup>

              {/* Kamar Tidur */}
              <FilterGroup label="Kamar Tidur">
                <div className="grid grid-cols-5 gap-2">
                  {KAMAR_OPSI.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() =>
                        setFilters({ ...filters, kamarTidur: opt.value })
                      }
                      className={cn(
                        "px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                        filters.kamarTidur === opt.value
                          ? "bg-forest text-white border-forest"
                          : "bg-white text-gray-700 border-warm-border hover:bg-warm-sand"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </FilterGroup>
            </div>

            {/* Footer actions */}
            <div className="sticky bottom-0 bg-white border-t border-warm-border p-4 flex gap-2">
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-warm-border hover:bg-warm-sand text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={handleApply}
                className="flex-1 px-4 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-semibold text-sm"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function FilterGroup({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-900 mb-2">
        {label}
      </label>
      {children}
    </div>
  )
}