import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { ListingForm } from "@/components/forms/ListingForm"
import { DeleteListingButton } from "@/components/dashboard/DeleteListingButton"
import { parseFoto } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Edit Listing",
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditListingPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/auth/masuk")

  const { id } = await params

  const listing = await db.listing.findUnique({
    where: { id },
  })

  if (!listing) notFound()

  if (listing.userId !== session.user.id) {
    redirect("/dashboard/listing")
  }

  const initialData = {
    ...listing,
    harga: Number(listing.harga),
    foto: parseFoto(listing.foto),
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/listing"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-forest transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Listing Saya
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Listing</h1>
            <p className="text-sm text-gray-600 mt-1">
              Perbarui detail properti kamu.
            </p>
          </div>
          <DeleteListingButton
            listingId={listing.id}
            listingTitle={listing.judul}
            variant="full"
          />
        </div>
      </div>

      <ListingForm mode="edit" initialData={initialData} />
    </div>
  )
}