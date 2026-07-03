import Link from "next/link"
import Image from "next/image"
import { MapPin } from "lucide-react"
import { PriceDisplay } from "@/components/ui-custom/PriceDisplay"
import { SpecRow } from "@/components/ui-custom/SpecRow"
import { PhotoPlaceholder } from "@/components/ui-custom/PhotoPlaceholder"
import { PropertyBadge } from "@/components/ui-custom/PropertyBadge"
import { BookmarkButton } from "@/components/ui-custom/BookmarkButton"
import type { ListingCardData } from "@/types"

interface ListingCardMediumProps {
  listing: ListingCardData
  priority?: boolean
}

export function ListingCardMedium({
  listing,
  priority = false,
}: ListingCardMediumProps) {
  const foto = listing.foto[0]
  const isTerjual = listing.status === "TERJUAL"
  const spec = []

  if (listing.kamarTidur) {
    spec.push({ icon: "kamar" as const, value: listing.kamarTidur })
  }
  if (listing.kamarMandi) {
    spec.push({ icon: "mandi" as const, value: listing.kamarMandi })
  }
  spec.push({ icon: "tanah" as const, value: listing.luasTanah })
  if (listing.luasBangunan) {
    spec.push({ icon: "bangunan" as const, value: listing.luasBangunan })
  }

  return (
    <Link
      href={`/rumah/${listing.slug}`}
      aria-label={`Lihat detail ${listing.judul}`}
      className="card-menengah group block h-full transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative overflow-hidden">
        {foto ? (
          <div className="aspect-[4/3] relative bg-warm-sand">
            <Image
              src={foto}
              alt={listing.judul}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              className="object-cover"
            />
          </div>
        ) : (
          <PhotoPlaceholder aspectRatio="4/3" />
        )}

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <PropertyBadge tipe={listing.tipeTransaksi} size="sm" />
          <PropertyBadge tipe="MENENGAH" size="sm" />
        </div>

        <div className="absolute top-2 right-2">
          <BookmarkButton listingId={listing.id} variant="icon" />
        </div>

        {isTerjual && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
            <div className="bg-blue-600 text-white px-4 py-1.5 rounded font-bold text-sm shadow-lg -rotate-6">
              TERJUAL
            </div>
          </div>
        )}
      </div>

      <div className="p-3 space-y-2 bg-white">
        <PriceDisplay harga={listing.harga} size="md" singkat />

        <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-snug min-h-[2.5rem]">
          {listing.judul}
        </h3>

        <div className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">
            {listing.kota}, {listing.provinsi}
          </span>
        </div>

        <div className="pt-1">
          <SpecRow items={spec} variant="compact" />
        </div>
      </div>
    </Link>
  )
}