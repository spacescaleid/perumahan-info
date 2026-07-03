import { cn } from "@/lib/utils"
import { Sparkles, Star, CheckCircle2 } from "lucide-react"
import type { TipeIklan, TipeTransaksi } from "@/types"

type BadgeType = TipeIklan | TipeTransaksi | "BARU" | "TERJUAL"

interface PropertyBadgeProps {
  tipe: BadgeType
  size?: "sm" | "md"
  className?: string
}

const badgeConfig: Record<BadgeType, {
  label: string
  icon: typeof Star | null
  className: string
}> = {
  PREMIUM: {
    label: "PREMIUM",
    icon: Star,
    className: "bg-premium-border text-white",
  },
  MENENGAH: {
    label: "UNGGULAN",
    icon: Sparkles,
    className: "bg-menengah-border text-white",
  },
  GRATIS: {
    label: "",
    icon: null,
    className: "hidden",
  },
  DIJUAL: {
    label: "Dijual",
    icon: null,
    className: "bg-forest text-white",
  },
  DISEWA: {
    label: "Disewa",
    icon: null,
    className: "bg-blue-600 text-white",
  },
  BARU: {
    label: "Baru",
    icon: null,
    className: "bg-forest-light text-forest-dark",
  },
  TERJUAL: {
    label: "TERJUAL",
    icon: CheckCircle2,
    className: "bg-blue-600 text-white",
  },
}

export function PropertyBadge({
  tipe,
  size = "sm",
  className,
}: PropertyBadgeProps) {
  const config = badgeConfig[tipe]

  if (!config || !config.label) return null

  const Icon = config.icon
  const sizeClass = size === "sm"
    ? "text-[10px] px-2 py-0.5 gap-1"
    : "text-xs px-2.5 py-1 gap-1.5"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm font-bold uppercase tracking-wider",
        sizeClass,
        config.className,
        className
      )}
    >
      {Icon && <Icon className={size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} />}
      {config.label}
    </span>
  )
}