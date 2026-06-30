"use client"

import { useEffect, useState } from "react"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { getBrowserId } from "@/lib/browser-id"
import type { TmdbResult } from "@/lib/types"

const GENRE_NAMES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
}

export function BecauseYouWatched() {
  const [groups, setGroups] = useState<Map<string, TmdbResult[]>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const res = await fetch("/api/recommendations", {
          headers: { "X-Browser-Id": getBrowserId() },
        })
        if (res.ok) {
          const data: TmdbResult[] = await res.json()
          const grouped = new Map<string, TmdbResult[]>()
          for (const item of data) {
            const genreId = item.genre_ids?.[0] || 0
            const name = GENRE_NAMES[genreId] || "Other"
            const list = grouped.get(name) || []
            list.push(item)
            grouped.set(name, list)
          }
          setGroups(grouped)
        }
      } catch {
        // silent
      }
      setLoading(false)
    }
    fetchRecs()
  }, [])

  if (loading || groups.size === 0) return null

  return (
    <>
      {Array.from(groups.entries()).map(([genre, items]) => (
        <RecommendationsRow key={genre} title={genre} items={items} />
      ))}
    </>
  )
}
