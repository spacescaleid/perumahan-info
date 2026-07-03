"use client"

import { useState, useRef, ChangeEvent, DragEvent } from "react"
import Image from "next/image"
import { Upload, X, ImagePlus, Loader2, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
  value: string[]
  onChange: (urls: string[]) => void
  maxFiles?: number
  onUpload?: (file: File) => Promise<{ url: string | null; error: string | null }>
  className?: string
}

export function ImageUpload({
  value,
  onChange,
  maxFiles = 5,
  onUpload,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [dragActive, setDragActive] = useState(false)

  const handleFiles = async (files: FileList | File[]) => {
    setError("")

    const fileArray = Array.from(files)
    const totalAfterAdd = value.length + fileArray.length

    if (totalAfterAdd > maxFiles) {
      setError(`Maksimal ${maxFiles} foto`)
      return
    }

    setUploading(true)

    if (onUpload) {
      // Upload beneran ke server
      const uploadedUrls: string[] = []
      for (const file of fileArray) {
        const result = await onUpload(file)
        if (result.error) {
          setError(result.error)
          setUploading(false)
          return
        }
        if (result.url) uploadedUrls.push(result.url)
      }
      onChange([...value, ...uploadedUrls])
    } else {
      // Fallback: pakai object URL untuk preview (development mode)
      const localUrls = fileArray.map((file) => URL.createObjectURL(file))
      onChange([...value, ...localUrls])
    }

    setUploading(false)
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
    // Reset input value biar bisa upload file yang sama lagi
    if (inputRef.current) inputRef.current.value = ""
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleRemove = (idx: number) => {
    const newValue = value.filter((_, i) => i !== idx)
    onChange(newValue)
  }

  const canAddMore = value.length < maxFiles

  return (
    <div className={cn("space-y-3", className)}>
      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Preview grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
          {value.map((url, idx) => (
            <div
              key={idx}
              className="relative aspect-square rounded-lg overflow-hidden bg-warm-sand group"
            >
              <Image
                src={url}
                alt={`Foto ${idx + 1}`}
                fill
                sizes="200px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Hapus foto ${idx + 1}`}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {idx === 0 && (
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-sm bg-forest text-white text-[10px] font-bold uppercase">
                  Foto Utama
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload area */}
      {canAddMore && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
            dragActive
              ? "border-forest bg-forest-light/50"
              : "border-warm-border hover:border-forest hover:bg-warm-sand/50",
            uploading && "opacity-60 pointer-events-none"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            onChange={handleInputChange}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer flex flex-col items-center"
          >
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-forest animate-spin mb-2" />
                <span className="text-sm text-gray-600">Mengunggah...</span>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-forest-light flex items-center justify-center mb-2">
                  <ImagePlus className="w-5 h-5 text-forest" />
                </div>
                <span className="text-sm font-semibold text-gray-900 mb-0.5">
                  Klik untuk pilih foto atau drag & drop di sini
                </span>
                <span className="text-xs text-gray-500">
                  JPG, PNG, WebP (maks 5MB per foto)
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  {value.length} / {maxFiles} foto terpakai
                </span>
              </>
            )}
          </label>
        </div>
      )}

      {!canAddMore && (
        <p className="text-xs text-gray-500 text-center">
          Kamu sudah mencapai maksimal {maxFiles} foto. Hapus foto untuk mengganti.
        </p>
      )}
    </div>
  )
}