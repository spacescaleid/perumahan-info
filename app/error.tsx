"use client"

import { useEffect } from "react"
import Link from "next/link"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-4">🏚️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Terjadi Kesalahan
        </h1>
        <p className="text-gray-600 mb-6">
          Maaf, ada sesuatu yang tidak berjalan sebagaimana mestinya.
          Coba muat ulang halaman.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-medium transition-colors"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="px-6 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-900 rounded-lg font-medium transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  )
}