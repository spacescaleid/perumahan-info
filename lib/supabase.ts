import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "⚠️ Supabase env variables belum di-set. Upload foto tidak akan berfungsi."
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

const BUCKET_NAME = "listing-foto"

export async function uploadFoto(
  file: File,
  userId: string
): Promise<{ url: string | null; error: string | null }> {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      return {
        url: null,
        error:
          "Supabase belum dikonfigurasi. Cek env.local dan restart server.",
      }
    }

    // Validasi extension
    const fileExt = file.name.split(".").pop()?.toLowerCase()
    const allowedExt = ["jpg", "jpeg", "png", "webp"]

    if (!fileExt || !allowedExt.includes(fileExt)) {
      return {
        url: null,
        error: "Format foto harus JPG, PNG, atau WebP",
      }
    }

    // Validasi size
    if (file.size > 5 * 1024 * 1024) {
      return { url: null, error: "Ukuran foto maksimal 5MB" }
    }

    // Generate unique filename
    const timestamp = Date.now()
    const random = Math.random().toString(36).slice(2, 8)
    const fileName = `${userId}/${timestamp}-${random}.${fileExt}`

    // Upload ke Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      })

    if (error) {
      console.error("Supabase upload error:", error)
      return {
        url: null,
        error: `Upload gagal: ${error.message}`,
      }
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path)

    return { url: urlData.publicUrl, error: null }
  } catch (err) {
    console.error("Upload error:", err)
    return {
      url: null,
      error: err instanceof Error ? err.message : "Upload gagal",
    }
  }
}

export async function hapusFoto(url: string): Promise<boolean> {
  try {
    // Extract path dari URL
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split(`${BUCKET_NAME}/`)
    if (pathParts.length < 2) return false

    const path = pathParts[1]

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path])

    if (error) {
      console.error("Delete error:", error)
      return false
    }
    return true
  } catch (err) {
    console.error("Delete error:", err)
    return false
  }
}