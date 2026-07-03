import { cn } from "@/lib/utils"
import {
  BedDouble,
  Bath,
  Ruler,
  Home,
  Car,
  Calendar,
  FileText,
} from "lucide-react"

type SpecIconType = "kamar" | "mandi" | "tanah" | "bangunan" | "garasi" | "tahun" | "sertifikat"

interface SpecItem {
  icon: SpecIconType
  value: string | number
  label?: string
}

interface SpecRowProps {
  items: SpecItem[]
  variant?: "compact" | "grid" | "detail"
  className?: string
}

const iconMap = {
  kamar: BedDouble,
  mandi: Bath,
  tanah: Ruler,
  bangunan: Home,
  garasi: Car,
  tahun: Calendar,
  sertifikat: FileText,
}

const labelMap: Record<SpecIconType, string> = {
  kamar: "K. Tidur",
  mandi: "K. Mandi",
  tanah: "L. Tanah",
  bangunan: "L. Bangunan",
  garasi: "Garasi",
  tahun: "Tahun",
  sertifikat: "Sertifikat",
}

const suffixMap: Record<SpecIconType, string> = {
  kamar: "",
  mandi: "",
  tanah: "m²",
  bangunan: "m²",
  garasi: "",
  tahun: "",
  sertifikat: "",
}

export function SpecRow({ items, variant = "compact", className }: SpecRowProps) {
  if (variant === "compact") {
    return (
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
        {items.map((item, idx) => {
          const Icon = iconMap[item.icon]
          const suffix = suffixMap[item.icon]
          return (
            <div key={idx} className="flex items-center gap-1 text-sm text-gray-700">
              <Icon className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <span className="font-medium">
                {item.value}
                {suffix}
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  if (variant === "grid") {
    return (
      <div className={cn("grid grid-cols-3 gap-2", className)}>
        {items.map((item, idx) => {
          const Icon = iconMap[item.icon]
          const suffix = suffixMap[item.icon]
          const label = item.label || labelMap[item.icon]
          return (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-warm-sand text-center"
            >
              <Icon className="w-5 h-5 text-forest mb-1" />
              <div className="font-bold text-sm text-gray-900">
                {item.value}
                {suffix}
              </div>
              <div className="text-[11px] text-gray-500 mt-0.5">{label}</div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col divide-y divide-warm-border", className)}>
      {items.map((item, idx) => {
        const Icon = iconMap[item.icon]
        const suffix = suffixMap[item.icon]
        const label = item.label || labelMap[item.icon]
        return (
          <div key={idx} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2 text-gray-600">
              <Icon className="w-4 h-4" />
              <span className="text-sm">{label}</span>
            </div>
            <div className="font-semibold text-sm text-gray-900">
              {item.value}
              {suffix}
            </div>
          </div>
        )
      })}
    </div>
  )
}