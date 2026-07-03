import { DashboardSidebar } from "@/components/layout/DashboardSidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-warm-bg">
      <div className="container-main py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          <DashboardSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  )
}