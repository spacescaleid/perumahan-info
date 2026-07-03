import Link from "next/link"
import Image from "next/image"
import { MapPin, Star } from "lucide-react"
import { PriceDisplay } from "@/components/ui-custom/PriceDisplay"
import { SpecRow } from "@/components/ui-custom/SpecRow"
import { PhotoPlaceholder } from "@/components/ui-custom/PhotoPlaceholder"
import { PropertyBadge } from "@/components/ui-custom/PropertyBadge"
import { WhatsAppButton } from "@/components/ui-custom/WhatsAppButton"
import type { ListingCardData } from "@/types"
import { BookmarkButton } from "@/components/ui-custom/BookmarkButton"

interface ListingCardPremiumProps {
    listing: ListingCardData & { whatsapp?: string }
    priority?: boolean
}

export function ListingCardPremium({
    listing,
    priority = false,
}: ListingCardPremiumProps) {
    const fotoUtama = listing.foto[0]
    const fotoKedua = listing.foto[1]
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
    if (listing.garasi) {
        spec.push({ icon: "garasi" as const, value: listing.garasi })
    }

    return (
        <article className="card-premium group h-full transition-all hover:-translate-y-0.5 hover:shadow-lg">
            {/* Label PREMIUM di atas */}
            <div className="flex items-center gap-1.5 px-4 pt-3 pb-2">
                <Star className="w-3.5 h-3.5 text-premium-border" fill="currentColor" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-premium-text">
                    Iklan Premium
                </span>
            </div>

            <Link
                href={`/rumah/${listing.slug}`}
                aria-label={`Lihat detail ${listing.judul}`}
                className="block"
            >
                {/* Foto — desktop tampil 2 foto side by side */}
                <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-0.5 bg-premium-border/20">
                    {/* Foto utama */}
                    <div className="relative overflow-hidden">
                        {fotoUtama ? (
                            <div className="aspect-[4/3] md:aspect-[3/2] relative bg-warm-sand">
                                <Image
                                    src={fotoUtama}
                                    alt={listing.judul}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    priority={priority}
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <PhotoPlaceholder aspectRatio="4/3" size="lg" />
                        )}

                        {/* Badge Dijual/Disewa */}
                        <div className="absolute top-2 left-2">
                            <PropertyBadge tipe={listing.tipeTransaksi} size="md" />
                        </div>
                    </div>

                    {/* Bookmark button */}
                    <div className="absolute top-2 right-2 z-10">
                        <BookmarkButton listingId={listing.id} variant="icon" />
                    </div>

                    {/* Foto kedua — hanya tampil di desktop */}
                    {fotoKedua ? (
                        <div className="hidden md:block relative overflow-hidden bg-warm-sand">
                            <div className="aspect-[3/2] relative">
                                <Image
                                    src={fotoKedua}
                                    alt={`${listing.judul} - Foto 2`}
                                    fill
                                    sizes="25vw"
                                    className="object-cover"
                                />
                            </div>
                            {listing.foto.length > 2 && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white font-semibold">
                                    +{listing.foto.length - 2} foto
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>
            </Link>

            {/* Konten */}
            <div className="p-4 space-y-3 bg-white">
                <Link href={`/rumah/${listing.slug}`} className="block">
                    {/* Harga besar */}
                    <PriceDisplay harga={listing.harga} size="lg" />

                    {/* Judul */}
                    <h3 className="font-bold text-base text-gray-900 line-clamp-2 leading-snug mt-1 hover:text-forest transition-colors">
                        {listing.judul}
                    </h3>

                    {/* Lokasi */}
                    <div className="flex items-center gap-1 text-sm text-gray-600 mt-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                            {listing.kota}, {listing.provinsi}
                        </span>
                    </div>

                    {/* Spec */}
                    <div className="pt-2">
                        <SpecRow items={spec} variant="compact" />
                    </div>
                </Link>

                {/* Tombol WA langsung — khusus premium */}
                {listing.whatsapp && (
                    <div className="pt-2 border-t border-warm-border">
                        <WhatsAppButton
                            nomor={listing.whatsapp}
                            judulListing={listing.judul}
                            kota={listing.kota}
                            provinsi={listing.provinsi}
                            harga={listing.harga}
                            slug={listing.slug}
                            variant="compact"
                            className="w-full"
                        />
                    </div>
                )}
            </div>
        </article>
    )
}