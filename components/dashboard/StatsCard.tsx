import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  color?: "forest" | "premium" | "menengah" | "default"
  hint?: string
}

const colorClass = {
  forest: {
    iconBg: "bg-forest-light",
    iconColor: "text-forest",
  },
  premium: {
    iconBg: "bg-premium-bg",
    iconColor: "text-premium-border",
  },
  menengah: {
    iconBg: "bg-menengah-bg",
    iconColor: "text-menengah-border",
  },
  default: {
    iconBg: "bg-warm-sand",
    iconColor: "text-gray-500",
  },
}

export function StatsCard({
  icon: Icon,
  label,
  value,
  color = "default",
  hint,
}: StatsCardProps) {
  const styles = colorClass[color]

  return (
    <div className="bg-white rounded-lg border border-warm-border p-4">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
            styles.iconBg
          )}
        >
          <Icon className={cn("w-5 h-5", styles.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-gray-500 font-medium">{label}</div>
          <div className="text-2xl font-bold text-gray-900 mt-0.5">
            {value}
          </div>
          {hint && (
            <div className="text-xs text-gray-500 mt-0.5">{hint}</div>
          )}
        </div>
      </div>
    </div>
  )
}