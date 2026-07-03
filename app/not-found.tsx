import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-gray-600 mb-6">
          Halaman yang kamu cari tidak ada atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-medium transition-colors"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}