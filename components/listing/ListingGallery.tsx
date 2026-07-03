"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X, ImageOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface ListingGalleryProps {
  foto: string[]
  judul: string
}

export function ListingGallery({ foto, judul }: ListingGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightbox, setLightbox] = useState(false)

  if (foto.length === 0) {
    return (
      <div className="aspect-[4/3] md:aspect-[16/10] bg-warm-sand rounded-lg flex flex-col items-center justify-center">
        <ImageOff className="w-16 h-16 text-gray-400" />
        <span className="text-sm text-gray-400 mt-2">Belum ada foto</span>
      </div>
    )
  }

  const prev = () => setActiveIdx((i) => (i === 0 ? foto.length - 1 : i - 1))
  const next = () => setActiveIdx((i) => (i === foto.length - 1 ? 0 : i + 1))

  return (
    <>
      {/* Main gallery */}
      <div className="space-y-2">
        {/* Foto utama */}
        <div
          className="relative aspect-[4/3] md:aspect-[16/10] bg-warm-sand rounded-lg overflow-hidden group cursor-zoom-in"
          onClick={() => setLightbox(true)}
        >
          <Image
            src={foto[activeIdx]}
            alt={`${judul} - Foto ${activeIdx + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, 66vw"
            priority
            className="object-cover"
          />

          {/* Counter foto */}
          <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/60 backdrop-blur-sm text-white text-xs font-medium rounded-md">
            {activeIdx + 1} / {foto.length}
          </div>

          {/* Nav buttons (hanya jika > 1 foto) */}
          {foto.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  prev()
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  next()
                }}
                aria-label="Foto selanjutnya"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {foto.length > 1 && (
          <div className="grid grid-cols-5 md:grid-cols-6 gap-2">
            {foto.slice(0, 6).map((f, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIdx(idx)}
                aria-label={`Foto ${idx + 1}`}
                className={cn(
                  "relative aspect-square rounded-md overflow-hidden bg-warm-sand transition-all",
                  activeIdx === idx
                    ? "ring-2 ring-forest ring-offset-2"
                    : "opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={f}
                  alt={`Thumbnail ${idx + 1}`}
                  fill
                  sizes="100px"
                  className="object-cover"
                />
                {/* Overlay untuk foto ke-6 kalau ada lebih */}
                {idx === 5 && foto.length > 6 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold text-sm">
                    +{foto.length - 6}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center animate-fade-in"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            aria-label="Tutup gallery"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-4 left-4 px-3 py-1.5 bg-white/10 text-white text-sm font-medium rounded-md">
            {activeIdx + 1} / {foto.length}
          </div>

          <div
            className="relative w-full h-full max-w-6xl max-h-[90vh] mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={foto[activeIdx]}
              alt={`${judul} - Foto ${activeIdx + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {foto.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  prev()
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  next()
                }}
                aria-label="Foto selanjutnya"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}