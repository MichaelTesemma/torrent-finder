"use client"

import { useState, useEffect, useCallback } from "react"
import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { getBrowserId } from "@/lib/browser-id"

interface FavoriteButtonProps {
  tmdbId: number
  title: string
  posterPath: string | null
  className?: string
}

export function FavoriteButton({ tmdbId, title, posterPath, className }: FavoriteButtonProps) {
  const [isFav, setIsFav] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const browserId = getBrowserId()
    if (!browserId) return
    fetch("/api/favorites", {
      headers: { "X-Browser-Id": browserId },
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.some((f: { tmdbId: number }) => f.tmdbId === tmdbId)) {
          setIsFav(true)
        }
      })
      .catch(() => {})
  }, [tmdbId])

  const toggle = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setLoading(true)
    const browserId = getBrowserId()
    if (!browserId) return
    try {
      const res = await fetch("/api/favorites", {
        headers: { "X-Browser-Id": browserId },
      })
      const current: { tmdbId: number; title: string; posterPath: string | null }[] = await res.json()
      const idx = current.findIndex((f) => f.tmdbId === tmdbId)
      let updated: typeof current
      if (idx >= 0) {
        updated = current.filter((_, i) => i !== idx)
      } else {
        updated = [...current, { tmdbId, title, posterPath }]
      }
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Browser-Id": browserId },
        body: JSON.stringify({ items: updated }),
      })
      setIsFav(idx < 0)
    } catch {
      // silent
    }
    setLoading(false)
  }, [tmdbId, title, posterPath])

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        "flex items-center justify-center rounded-full p-1.5 transition-colors",
        isFav
          ? "text-red-500 hover:text-red-400"
          : "text-white/70 hover:text-white",
        className
      )}
      aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        className={cn("h-4 w-4 transition-all", isFav && "fill-current")}
      />
    </button>
  )
}
