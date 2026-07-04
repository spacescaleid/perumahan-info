"use client"

import { useState, useEffect, FormEvent } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  MessageSquare,
  Send,
  Trash2,
  Reply,
  User,
  Shield,
  Loader2,
  AlertCircle,
  LogIn,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { formatTanggalSingkat } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface KomentarUser {
  id: string
  nama: string
  role: string
}

interface KomentarData {
  id: string
  isi: string
  userId: string
  listingId: string
  parentId: string | null
  createdAt: string
  user: KomentarUser
  replies?: KomentarData[]
}

interface KomentarSectionProps {
  listingId: string
}

export function KomentarSection({ listingId }: KomentarSectionProps) {
  const { data: session } = useSession()
  const [komentarList, setKomentarList] = useState<KomentarData[]>([])
  const [loading, setLoading] = useState(true)
  const [inputIsi, setInputIsi] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyIsi, setReplyIsi] = useState("")
  const [replySubmitting, setReplySubmitting] = useState(false)
  const [showReplies, setShowReplies] = useState<Record<string, boolean>>({})

  const fetchKomentar = async () => {
    try {
      const res = await fetch(`/api/komentar?listingId=${listingId}`)
      const data = await res.json()
      if (data.success) {
        setKomentarList(data.data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchKomentar()
  }, [listingId])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!inputIsi.trim()) return

    setSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/komentar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          isi: inputIsi.trim(),
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || "Gagal mengirim komentar")
        setSubmitting(false)
        return
      }

      setInputIsi("")
      fetchKomentar()
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setSubmitting(false)
    }
  }

  const handleReply = async (parentId: string) => {
    if (!replyIsi.trim()) return

    setReplySubmitting(true)

    try {
      const res = await fetch("/api/komentar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          isi: replyIsi.trim(),
          parentId,
        }),
      })

      const data = await res.json()

      if (data.success) {
        setReplyTo(null)
        setReplyIsi("")
        setShowReplies({ ...showReplies, [parentId]: true })
        fetchKomentar()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setReplySubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus komentar ini?")) return

    try {
      const res = await fetch(`/api/komentar/${id}`, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        fetchKomentar()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const toggleReplies = (id: string) => {
    setShowReplies({ ...showReplies, [id]: !showReplies[id] })
  }

  const totalKomentar = komentarList.reduce(
    (acc, k) => acc + 1 + (k.replies?.length || 0),
    0
  )

  return (
    <div className="border-t border-warm-border pt-6">
      <div className="flex items-center gap-2 mb-5">
        <MessageSquare className="w-5 h-5 text-forest" />
        <h2 className="font-bold text-gray-900">
          Komentar {totalKomentar > 0 && `(${totalKomentar})`}
        </h2>
      </div>

      {/* Form input komentar baru */}
      {session?.user ? (
        <form onSubmit={handleSubmit} className="mb-6">
          {error && (
            <div className="mb-3 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-forest-light flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-forest" />
            </div>
            <div className="flex-1">
              <textarea
                value={inputIsi}
                onChange={(e) => setInputIsi(e.target.value)}
                placeholder="Tulis komentar atau pertanyaan..."
                rows={2}
                maxLength={1000}
                disabled={submitting}
                className="w-full px-3 py-2 rounded-lg border border-warm-border bg-white text-sm resize-none focus:outline-none focus:ring-1 focus:border-forest focus:ring-forest"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">
                  {inputIsi.length}/1000
                </span>
                <button
                  type="submit"
                  disabled={submitting || !inputIsi.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-forest hover:bg-forest-dark text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Kirim
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 rounded-lg bg-warm-sand border border-warm-border text-center">
          <LogIn className="w-5 h-5 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 mb-2">
            Masuk untuk mengirim komentar
          </p>
          <Link
            href={`/auth/masuk?callbackUrl=/rumah/${listingId}`}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-forest hover:bg-forest-dark text-white text-sm font-semibold"
          >
            Masuk Sekarang
          </Link>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      )}

      {/* Empty */}
      {!loading && komentarList.length === 0 && (
        <div className="text-center py-8">
          <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">
            Belum ada komentar. Jadilah yang pertama!
          </p>
        </div>
      )}

      {/* List komentar */}
      {!loading && komentarList.length > 0 && (
        <div className="space-y-4">
          {komentarList.map((komentar) => (
            <KomentarItem
              key={komentar.id}
              komentar={komentar}
              sessionUserId={session?.user?.id}
              sessionUserRole={session?.user?.role}
              onDelete={handleDelete}
              replyTo={replyTo}
              setReplyTo={setReplyTo}
              replyIsi={replyIsi}
              setReplyIsi={setReplyIsi}
              replySubmitting={replySubmitting}
              onReply={handleReply}
              showReplies={showReplies[komentar.id] ?? false}
              toggleReplies={() => toggleReplies(komentar.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function KomentarItem({
  komentar,
  sessionUserId,
  sessionUserRole,
  onDelete,
  replyTo,
  setReplyTo,
  replyIsi,
  setReplyIsi,
  replySubmitting,
  onReply,
  showReplies,
  toggleReplies,
}: {
  komentar: KomentarData
  sessionUserId?: string
  sessionUserRole?: string
  onDelete: (id: string) => void
  replyTo: string | null
  setReplyTo: (id: string | null) => void
  replyIsi: string
  setReplyIsi: (val: string) => void
  replySubmitting: boolean
  onReply: (parentId: string) => void
  showReplies: boolean
  toggleReplies: () => void
}) {
  const isOwner = sessionUserId === komentar.userId
  const isAdmin = sessionUserRole === "ADMIN"
  const canDelete = isOwner || isAdmin
  const isReplying = replyTo === komentar.id
  const replyCount = komentar.replies?.length || 0

  return (
    <div className="flex gap-3">
      <div
        className={cn(
          "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
          komentar.user.role === "ADMIN" ? "bg-red-100" : "bg-warm-sand"
        )}
      >
        {komentar.user.role === "ADMIN" ? (
          <Shield className="w-4 h-4 text-red-600" />
        ) : (
          <User className="w-4 h-4 text-gray-500" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-gray-900">
            {komentar.user.nama}
          </span>
          {komentar.user.role === "ADMIN" && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-red-100 text-red-700 font-bold uppercase tracking-wider">
              Admin
            </span>
          )}
          <span className="text-xs text-gray-400">
            {formatTanggalSingkat(komentar.createdAt)}
          </span>
        </div>

        <p className="text-sm text-gray-700 mt-1 whitespace-pre-line break-words">
          {komentar.isi}
        </p>

        {/* Action buttons */}
        <div className="flex items-center gap-3 mt-2">
          {sessionUserId && (
            <button
              onClick={() => {
                if (isReplying) {
                  setReplyTo(null)
                  setReplyIsi("")
                } else {
                  setReplyTo(komentar.id)
                }
              }}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-forest"
            >
              <Reply className="w-3 h-3" />
              {isReplying ? "Batal" : "Balas"}
            </button>
          )}

          {replyCount > 0 && (
            <button
              onClick={toggleReplies}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-forest"
            >
              {showReplies ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
              {replyCount} balasan
            </button>
          )}

          {canDelete && (
            <button
              onClick={() => onDelete(komentar.id)}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-600"
            >
              <Trash2 className="w-3 h-3" />
              Hapus
            </button>
          )}
        </div>

        {/* Reply form */}
        {isReplying && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={replyIsi}
              onChange={(e) => setReplyIsi(e.target.value)}
              placeholder={`Balas ${komentar.user.nama}...`}
              maxLength={1000}
              disabled={replySubmitting}
              autoFocus
              className="flex-1 px-3 py-1.5 rounded-md border border-warm-border text-sm focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  onReply(komentar.id)
                }
              }}
            />
            <button
              onClick={() => onReply(komentar.id)}
              disabled={replySubmitting || !replyIsi.trim()}
              className="px-3 py-1.5 rounded-md bg-forest hover:bg-forest-dark text-white text-xs font-semibold disabled:opacity-50"
            >
              {replySubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}

        {/* Replies */}
        {showReplies && komentar.replies && komentar.replies.length > 0 && (
          <div className="mt-3 pl-4 border-l-2 border-warm-border space-y-3">
            {komentar.replies.map((reply) => (
              <div key={reply.id} className="flex gap-2.5">
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center shrink-0",
                    reply.user.role === "ADMIN" ? "bg-red-100" : "bg-warm-sand"
                  )}
                >
                  {reply.user.role === "ADMIN" ? (
                    <Shield className="w-3 h-3 text-red-600" />
                  ) : (
                    <User className="w-3 h-3 text-gray-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-xs text-gray-900">
                      {reply.user.nama}
                    </span>
                    {reply.user.role === "ADMIN" && (
                      <span className="text-[8px] px-1 py-0.5 rounded-sm bg-red-100 text-red-700 font-bold uppercase tracking-wider">
                        Admin
                      </span>
                    )}
                    <span className="text-[11px] text-gray-400">
                      {formatTanggalSingkat(reply.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line break-words">
                    {reply.isi}
                  </p>
                  {(sessionUserId === reply.userId || sessionUserRole === "ADMIN") && (
                    <button
                      onClick={() => onDelete(reply.id)}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-600 mt-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}