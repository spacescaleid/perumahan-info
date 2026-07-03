"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: "danger" | "warning"
  requireTypeToConfirm?: string
  loading?: boolean
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal",
  variant = "danger",
  requireTypeToConfirm,
  loading = false,
}: ConfirmDialogProps) {
  const [typedText, setTypedText] = useState("")

  // Reset typed text saat dialog dibuka/ditutup
  useEffect(() => {
    if (!open) {
      setTypedText("")
    }
  }, [open])

  // Prevent body scroll saat dialog terbuka
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  // Close on ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose()
    }
    if (open) {
      window.addEventListener("keydown", handleEsc)
      return () => window.removeEventListener("keydown", handleEsc)
    }
  }, [open, loading, onClose])

  if (!open) return null

  const isConfirmDisabled =
    loading ||
    (requireTypeToConfirm ? typedText !== requireTypeToConfirm : false)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !loading && onClose()}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl">
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={loading}
          aria-label="Tutup dialog"
          className="absolute top-3 right-3 p-1.5 rounded-md hover:bg-warm-sand text-gray-500 disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div
              className={cn(
                "w-11 h-11 rounded-full flex items-center justify-center shrink-0",
                variant === "danger" && "bg-red-100",
                variant === "warning" && "bg-amber-100"
              )}
            >
              <AlertTriangle
                className={cn(
                  "w-5 h-5",
                  variant === "danger" && "text-red-600",
                  variant === "warning" && "text-amber-600"
                )}
              />
            </div>
            <div className="flex-1 pt-1">
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                {title}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {/* Type to confirm */}
          {requireTypeToConfirm && (
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Ketik <span className="font-mono text-red-600">{requireTypeToConfirm}</span> untuk konfirmasi:
              </label>
              <input
                type="text"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                disabled={loading}
                autoFocus
                className={cn(
                  "w-full px-3 py-2 rounded-lg border bg-white text-sm font-mono",
                  "focus:outline-none focus:ring-1 focus:border-red-500 focus:ring-red-500",
                  "border-warm-border"
                )}
                placeholder={requireTypeToConfirm}
              />
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg border border-warm-border hover:bg-warm-sand text-gray-900 font-medium text-sm disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              onClick={() => onConfirm()}
              disabled={isConfirmDisabled}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                variant === "danger" && "bg-red-600 hover:bg-red-700",
                variant === "warning" && "bg-amber-600 hover:bg-amber-700"
              )}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}