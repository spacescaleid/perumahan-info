import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSlug(text: string, id: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
  return `${base}-${id.slice(-6)}`
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + "..."
}

export function parseFoto(fotoString: string | string[]): string[] {
  if (Array.isArray(fotoString)) return fotoString
  try {
    const parsed = JSON.parse(fotoString)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function stringifyFoto(foto: string[]): string {
  return JSON.stringify(foto)
}

export function getExpiredAt(durasiHari: number): Date {
  const date = new Date()
  date.setDate(date.getDate() + durasiHari)
  return date
}

export function isExpired(expiredAt: Date | null | undefined): boolean {
  if (!expiredAt) return false
  return new Date() > new Date(expiredAt)
}

export function formatTanggal(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function formatTanggalSingkat(date: Date | string): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return "Hari ini"
  if (days === 1) return "Kemarin"
  if (days < 7) return `${days} hari lalu`
  if (days < 30) return `${Math.floor(days / 7)} minggu lalu`
  if (days < 365) return `${Math.floor(days / 30)} bulan lalu`
  return `${Math.floor(days / 365)} tahun lalu`
}

export function bigIntToNumber(value: bigint | number | null | undefined): number {
  if (value === null || value === undefined) return 0
  if (typeof value === "bigint") return Number(value)
  return value
}