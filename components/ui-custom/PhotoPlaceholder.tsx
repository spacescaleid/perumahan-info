import { cn } from "@/lib/utils"
import { ImageOff } from "lucide-react"

interface PhotoPlaceholderProps {
  aspectRatio?: "square" | "4/3" | "16/9"
  size?: "sm" | "md" | "lg"
  className?: string
}

const aspectClass = {
  square: "aspect-square",
  "4/3": "aspect-[4/3]",
  "16/9": "aspect-video",
}

const iconSize = {
  sm: "w-6 h-6",
  md: "w-10 h-10",
  lg: "w-16 h-16",
}

export function PhotoPlaceholder({
  aspectRatio = "4/3",
  size = "md",
  className,
}: PhotoPlaceholderProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center bg-warm-sand",
        aspectClass[aspectRatio],
        className
      )}
    >
      <ImageOff className={cn(iconSize[size], "text-gray-400")} />
      <span className="text-xs text-gray-400 mt-1.5 font-medium">
        Belum ada foto
      </span>
    </div>
  )
}