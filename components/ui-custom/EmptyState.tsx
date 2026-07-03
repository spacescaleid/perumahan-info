import Link from "next/link"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface EmptyStateAction {
  label: string
  href?: string
  onClick?: () => void
  variant?: "primary" | "secondary"
}

interface EmptyStateProps {
  icon?: LucideIcon | string
  judul: string
  deskripsi?: string
  actions?: EmptyStateAction[]
  className?: string
}

export function EmptyState({
  icon,
  judul,
  deskripsi,
  actions = [],
  className,
}: EmptyStateProps) {
  const IconComponent = typeof icon === "function" ? icon : null
  const emojiIcon = typeof icon === "string" ? icon : null

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-12 px-4",
        className
      )}
    >
      {IconComponent ? (
        <IconComponent className="w-12 h-12 text-gray-400 mb-4" />
      ) : emojiIcon ? (
        <div className="text-5xl mb-4">{emojiIcon}</div>
      ) : (
        <div className="text-5xl mb-4">🏡</div>
      )}

      <h3 className="text-lg font-semibold text-gray-900 mb-1.5">
        {judul}
      </h3>

      {deskripsi && (
        <p className="text-sm text-gray-600 max-w-sm leading-relaxed mb-6">
          {deskripsi}
        </p>
      )}

      {actions.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 w-full max-w-sm">
          {actions.map((action, idx) => {
            const buttonClass = cn(
              "px-5 py-2.5 rounded-lg font-medium text-sm transition-colors flex-1 text-center",
              action.variant === "secondary"
                ? "border border-warm-border hover:bg-warm-sand text-gray-900"
                : "bg-forest hover:bg-forest-dark text-white"
            )

            if (action.href) {
              return (
                <Link key={idx} href={action.href} className={buttonClass}>
                  {action.label}
                </Link>
              )
            }

            return (
              <button key={idx} onClick={action.onClick} className={buttonClass}>
                {action.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}