import { cn } from "@/lib/utils"
import { ListingCard } from "./ListingCard"
import { ListingCardMedium } from "./ListingCardMedium"
import { ListingCardPremium } from "./ListingCardPremium"
import { ListingCardSkeleton } from "./ListingCardSkeleton"
import { EmptyState } from "@/components/ui-custom/EmptyState"
import type { ListingCardData } from "@/types"

interface ListingGridProps {
  listings: (ListingCardData & { whatsapp?: string })[]
  variant?: "default" | "premium" | "medium"
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyActionLabel?: string
  emptyActionHref?: string
  columns?: 2 | 3 | 4
  className?: string
}

const gridClass = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}

const premiumGridClass = "grid-cols-1 lg:grid-cols-2"
const mediumGridClass = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"

export function ListingGrid({
  listings,
  variant = "default",
  loading = false,
  emptyTitle = "Belum ada listing",
  emptyDescription = "Coba cari di lokasi lain atau jadilah yang pertama pasang iklan.",
  emptyActionLabel = "Pasang Iklan Gratis",
  emptyActionHref = "/pasang-iklan",
  columns = 3,
  className,
}: ListingGridProps) {
  // Loading state
  if (loading) {
    const skeletonCount = variant === "premium" ? 2 : 8
    const gridCls =
      variant === "premium"
        ? premiumGridClass
        : variant === "medium"
        ? mediumGridClass
        : gridClass[columns]

    return (
      <div className={cn("grid gap-3 md:gap-4", gridCls, className)}>
        <ListingCardSkeleton variant={variant} count={skeletonCount} />
      </div>
    )
  }

  // Empty state
  if (listings.length === 0) {
    return (
      <EmptyState
        judul={emptyTitle}
        deskripsi={emptyDescription}
        actions={[
          {
            label: emptyActionLabel,
            href: emptyActionHref,
            variant: "primary",
          },
        ]}
      />
    )
  }

  // Premium grid
  if (variant === "premium") {
    return (
      <div className={cn("grid gap-4 md:gap-6", premiumGridClass, className)}>
        {listings.map((listing, idx) => (
          <ListingCardPremium
            key={listing.id}
            listing={listing}
            priority={idx < 2}
          />
        ))}
      </div>
    )
  }

  // Medium grid
  if (variant === "medium") {
    return (
      <div className={cn("grid gap-3 md:gap-4", mediumGridClass, className)}>
        {listings.map((listing, idx) => (
          <ListingCardMedium
            key={listing.id}
            listing={listing}
            priority={idx < 4}
          />
        ))}
      </div>
    )
  }

  // Default grid
  return (
    <div className={cn("grid gap-3 md:gap-4", gridClass[columns], className)}>
      {listings.map((listing, idx) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          priority={idx < 4}
        />
      ))}
    </div>
  )
}