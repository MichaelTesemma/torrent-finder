"use client"

import { useState, useEffect } from "react"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { getBrowserId } from "@/lib/browser-id"
import { imageUrl } from "@/lib/tmdb"
import { cn } from "@/lib/utils"
import type { TmdbResult } from "@/lib/types"

interface FavoriteItem {
  tmdbId: number
  title: string
  posterPath: string | null
}

export function FavoritesWatched() {
  const [tab, setTab] = useState<"favorites" | "watched" | null>(null)
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [watched, setWatched] = useState<TmdbResult[]>([])

  useEffect(() => {
    const browserId = getBrowserId()
    if (!browserId) return
    fetch("/api/favorites", {
      headers: { "X-Browser-Id": browserId },
    })
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setFavorites(data) })
      .catch(() => {})
    fetch("/api/watched-history", {
      headers: { "X-Browser-Id": browserId },
    })
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setWatched(data) })
      .catch(() => {})
  }, [])

  return (
    <section className="py-8">
      <div className="mb-4 flex items-center gap-2 flex-wrap">
        <h2 className="text-xl font-semibold">Your Library</h2>
        {[
          { key: "favorites" as const, label: `Favorites ❤`, count: favorites.length },
          { key: "watched" as const, label: `Watched 👁`, count: watched.length },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(tab === t.key ? null : t.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              tab === t.key
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {tab === "favorites" && favorites.length > 0 && (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {favorites.map((item) => (
            <a
              key={item.tmdbId}
              href={`/movie/${item.tmdbId}`}
              className="w-[140px] shrink-0 group"
            >
              <div className="aspect-[2/3] overflow-hidden rounded-lg bg-muted">
                {item.posterPath ? (
                  <img
                    src={imageUrl(item.posterPath, "w185")!}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground text-xs p-2 text-center">
                    {item.title}
                  </div>
                )}
              </div>
              <p className="mt-1 truncate text-sm">{item.title}</p>
            </a>
          ))}
        </div>
      )}

      {tab === "watched" && watched.length > 0 && (
        <RecommendationsRow title="" items={watched} />
      )}

      {tab && ((tab === "favorites" && favorites.length === 0) || (tab === "watched" && watched.length === 0)) && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Nothing here yet. Start by exploring and marking things as favorites or watched.
        </p>
      )}
    </section>
  )
}
