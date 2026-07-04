// In-memory rate limiter (untuk dev/single-server).
// Untuk production multi-server, ganti ke Upstash Redis.

interface RateLimitRecord {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitRecord>()

// Cleanup expired records setiap 5 menit
if (typeof window === "undefined") {
  setInterval(() => {
    const now = Date.now()
    for (const [key, record] of store.entries()) {
      if (record.resetAt < now) store.delete(key)
    }
  }, 5 * 60 * 1000)
}

export interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
  retryAfterSeconds: number
}

export function rateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now()
  const record = store.get(identifier)

  if (!record || record.resetAt < now) {
    const resetAt = now + config.windowMs
    store.set(identifier, { count: 1, resetAt })
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt,
      retryAfterSeconds: 0,
    }
  }

  if (record.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.resetAt,
      retryAfterSeconds: Math.ceil((record.resetAt - now) / 1000),
    }
  }

  record.count++
  return {
    allowed: true,
    remaining: config.maxRequests - record.count,
    resetAt: record.resetAt,
    retryAfterSeconds: 0,
  }
}

// Preset config
export const RATE_LIMITS = {
  // Auth: sangat strict untuk cegah brute force
  LOGIN: { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5x per 15 menit
  REGISTER: { maxRequests: 3, windowMs: 60 * 60 * 1000 }, // 3x per jam

  // API mutations: moderate
  KOMENTAR: { maxRequests: 10, windowMs: 60 * 1000 }, // 10x per menit
  LISTING_CREATE: { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5x per jam
  TRANSAKSI: { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5x per jam

  // API reads: longgar
  DEFAULT: { maxRequests: 60, windowMs: 60 * 1000 }, // 60x per menit
}

/**
 * Helper untuk get identifier dari request (IP + optional userId).
 */
export function getRateLimitKey(
  request: Request,
  prefix: string,
  userId?: string
): string {
  const forwardedFor = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  const ip = forwardedFor?.split(",")[0].trim() || realIp || "unknown"
  return `${prefix}:${userId || ip}`
}
