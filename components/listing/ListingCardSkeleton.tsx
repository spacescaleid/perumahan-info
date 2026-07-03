import { cn } from "@/lib/utils"

interface ListingCardSkeletonProps {
  variant?: "default" | "premium" | "medium"
  count?: number
  className?: string
}

export function ListingCardSkeleton({
  variant = "default",
  count = 1,
  className,
}: ListingCardSkeletonProps) {
  const cards = Array.from({ length: count })

  return (
    <>
      {cards.map((_, idx) => (
        <div
          key={idx}
          className={cn(
            "rounded-lg overflow-hidden animate-pulse",
            variant === "premium" && "border border-premium-border bg-premium-bg",
            variant === "medium" && "border border-menengah-border bg-menengah-bg",
            variant === "default" && "border border-warm-border bg-white",
            className
          )}
        >
          {/* Foto skeleton */}
          <div className="aspect-[4/3] bg-warm-sand" />

          {/* Konten skeleton */}
          <div className="p-3 space-y-2.5">
            {/* Harga */}
            <div className="h-5 w-32 bg-warm-sand rounded" />
            {/* Judul */}
            <div className="space-y-1.5">
              <div className="h-4 w-full bg-warm-sand rounded" />
              <div className="h-4 w-3/4 bg-warm-sand rounded" />
            </div>
            {/* Lokasi */}
            <div className="h-3 w-24 bg-warm-sand rounded" />
            {/* Spec */}
            <div className="flex gap-2 pt-1">
              <div className="h-3 w-10 bg-warm-sand rounded" />
              <div className="h-3 w-10 bg-warm-sand rounded" />
              <div className="h-3 w-12 bg-warm-sand rounded" />
              <div className="h-3 w-12 bg-warm-sand rounded" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}