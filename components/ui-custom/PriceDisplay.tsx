import { cn } from "@/lib/utils"
import { formatRupiah, formatRupiahSingkat } from "@/lib/formatRupiah"

interface PriceDisplayProps {
  harga: number
  size?: "sm" | "md" | "lg" | "xl"
  singkat?: boolean
  perBulan?: boolean
  className?: string
}

const sizeStyles = {
  sm: { rp: "text-xs", angka: "text-base" },
  md: { rp: "text-sm", angka: "text-lg" },
  lg: { rp: "text-base", angka: "text-2xl" },
  xl: { rp: "text-lg", angka: "text-3xl md:text-4xl" },
}

export function PriceDisplay({
  harga,
  size = "md",
  singkat = false,
  perBulan = false,
  className,
}: PriceDisplayProps) {
  const styles = sizeStyles[size]

  if (singkat) {
    const hargaText = formatRupiahSingkat(harga)
    const parts = hargaText.split(" ")
    const rp = parts[0]
    const rest = parts.slice(1).join(" ")
    return (
      <div className={cn("inline-flex items-baseline gap-1 font-bold text-forest", className)}>
        <span className={cn(styles.rp, "font-semibold")}>{rp}</span>
        <span className={styles.angka}>{rest}</span>
        {perBulan && (
          <span className="text-xs font-normal text-gray-500 ml-1">/bulan</span>
        )}
      </div>
    )
  }

  const hargaText = formatRupiah(harga)
  const angkaOnly = hargaText.replace("Rp", "").trim()

  return (
    <div className={cn("inline-flex items-baseline gap-1 font-bold text-forest", className)}>
      <span className={cn(styles.rp, "font-semibold")}>Rp</span>
      <span className={styles.angka}>{angkaOnly}</span>
      {perBulan && (
        <span className="text-xs font-normal text-gray-500 ml-1">/bulan</span>
      )}
    </div>
  )
}