export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-warm-bg flex flex-col">
      <main className="flex-1 flex items-center justify-center py-8 md:py-12">
        {children}
      </main>

      <footer className="py-4 border-t border-warm-border">
        <div className="container-main text-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} perumahan.info. Semua hak dilindungi.
          </p>
        </div>
      </footer>
    </div>
  )
}