import { cn } from "@/lib/utils"

interface SectionDividerProps {
  color?: string
  flip?: boolean
  className?: string
}

export function SectionDivider({
  color = "#FAFAF8",
  flip = false,
  className,
}: SectionDividerProps) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden",
        flip && "rotate-180",
        className
      )}
      style={{ lineHeight: 0 }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="w-full h-6 md:h-10 block"
      >
        <path
          d="M0,20 C300,40 600,0 900,20 C1050,30 1150,15 1200,20 L1200,40 L0,40 Z"
          fill={color}
        />
      </svg>
    </div>
  )
}