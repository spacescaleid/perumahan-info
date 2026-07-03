import { MapPin, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ListingGallery } from "./ListingGallery"
import { SellerCard } from "./SellerCard"
import { PriceDisplay } from "@/components/ui-custom/PriceDisplay"
import { PropertyBadge } from "@/components/ui-custom/PropertyBadge"
import { SpecRow } from "@/components/ui-custom/SpecRow"
import { WhatsAppButton } from "@/components/ui-custom/WhatsAppButton"
import type { Listing } from "@/types"
import { BookmarkButton } from "@/components/ui-custom/BookmarkButton"

interface ListingDetailProps {
    listing: Listing
}

export function ListingDetail({ listing }: ListingDetailProps) {
    const specGrid = [
        listing.kamarTidur && {
            icon: "kamar" as const,
            value: listing.kamarTidur,
            label: "K. Tidur",
        },
        listing.kamarMandi && {
            icon: "mandi" as const,
            value: listing.kamarMandi,
            label: "K. Mandi",
        },
        { icon: "tanah" as const, value: listing.luasTanah, label: "L. Tanah" },
        listing.luasBangunan && {
            icon: "bangunan" as const,
            value: listing.luasBangunan,
            label: "L. Bangunan",
        },
        listing.garasi && {
            icon: "garasi" as const,
            value: listing.garasi,
            label: "Garasi",
        },
        listing.tahunDibangun && {
            icon: "tahun" as const,
            value: listing.tahunDibangun,
            label: "Tahun",
        },
    ].filter((item): item is NonNullable<typeof item> => Boolean(item))

    const informasi = [
        { label: "Tipe Properti", value: getTipePropertiLabel(listing.tipeProperti) },
        { label: "Tipe Iklan", value: getTipeTransaksiLabel(listing.tipeTransaksi) },
        listing.kondisi && {
            label: "Kondisi",
            value: listing.kondisi === "BARU" ? "Baru" : "Bekas",
        },
        listing.sertifikat && { label: "Sertifikat", value: listing.sertifikat },
        listing.tahunDibangun && {
            label: "Tahun Dibangun",
            value: listing.tahunDibangun.toString(),
        },
    ].filter((item): item is { label: string; value: string } => Boolean(item))

    return (
        <div className="pb-24 md:pb-8">
            {/* Back button */}
            <div className="container-main pt-4 pb-2">
                <Link
                    href="/cari"
                    className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Kembali ke pencarian
                </Link>
            </div>

            <div className="container-main">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Kolom kiri — konten utama */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Gallery */}
                        <ListingGallery foto={listing.foto} judul={listing.judul} />

                        {/* Info utama */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 flex-wrap">
                                <PropertyBadge tipe={listing.tipeTransaksi} size="md" />
                                {listing.tipeIklan !== "GRATIS" && (
                                    <PropertyBadge tipe={listing.tipeIklan} size="md" />
                                )}
                                {listing.kondisi === "BARU" && (
                                    <PropertyBadge tipe="BARU" size="md" />
                                )}
                            </div>

                            <PriceDisplay harga={listing.harga} size="xl" />

                            <div className="flex items-start justify-between gap-3">
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight text-balance flex-1">
                                    {listing.judul}
                                </h1>
                                <div className="shrink-0 mt-1">
                                    <BookmarkButton listingId={listing.id} variant="floating" />
                                </div>
                            </div>

                            <div className="flex items-start gap-1.5 text-gray-600">
                                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                <div>
                                    <div>{listing.alamat}</div>
                                    <div className="text-sm text-gray-500">
                                        {listing.kecamatan && `${listing.kecamatan}, `}
                                        {listing.kota}, {listing.provinsi}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Spec Grid */}
                        <div className="border-t border-warm-border pt-6">
                            <h2 className="font-bold text-gray-900 mb-3">Spesifikasi</h2>
                            <SpecRow items={specGrid} variant="grid" />
                        </div>

                        {/* Deskripsi */}
                        <div className="border-t border-warm-border pt-6">
                            <h2 className="font-bold text-gray-900 mb-3">Deskripsi</h2>
                            <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                                {listing.deskripsi}
                            </div>
                        </div>

                        {/* Informasi Properti */}
                        <div className="border-t border-warm-border pt-6">
                            <h2 className="font-bold text-gray-900 mb-3">Informasi Properti</h2>
                            <div className="rounded-lg border border-warm-border overflow-hidden">
                                {informasi.map((info, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between px-4 py-3 odd:bg-warm-sand"
                                    >
                                        <span className="text-sm text-gray-600">{info.label}</span>
                                        <span className="text-sm font-semibold text-gray-900">
                                            {info.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Kolom kanan — sidebar penjual (sticky di desktop) */}
                    <div className="lg:col-span-1">
                        <div className="lg:sticky lg:top-24">
                            {listing.user && (
                                <SellerCard
                                    nama={listing.user.nama}
                                    whatsapp={listing.user.whatsapp}
                                    memberSejak={listing.user.createdAt}
                                    judulListing={listing.judul}
                                    kota={listing.kota}
                                    provinsi={listing.provinsi}
                                    harga={listing.harga}
                                    slug={listing.slug}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating WhatsApp button (mobile only) */}
            {listing.user && (
                <WhatsAppButton
                    nomor={listing.user.whatsapp}
                    judulListing={listing.judul}
                    kota={listing.kota}
                    provinsi={listing.provinsi}
                    harga={listing.harga}
                    slug={listing.slug}
                    variant="fixed"
                />
            )}
        </div>
    )
}

function getTipePropertiLabel(tipe: string): string {
    const map: Record<string, string> = {
        RUMAH: "Rumah",
        APARTEMEN: "Apartemen",
        RUKO: "Ruko",
        TANAH: "Tanah",
    }
    return map[tipe] || tipe
}

function getTipeTransaksiLabel(tipe: string): string {
    const map: Record<string, string> = {
        DIJUAL: "Dijual",
        DISEWA: "Disewa",
    }
    return map[tipe] || tipe
}