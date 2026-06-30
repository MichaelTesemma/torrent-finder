import { NextRequest, NextResponse } from "next/server"
import { getFavorites } from "@/lib/favorites"
import { getWatchHistory, getWatchedIds } from "@/lib/watch-history"
import { getRecommendations } from "@/lib/tmdb"
import type { TmdbResult } from "@/lib/types"

export async function GET(req: NextRequest) {
  const browserId = req.headers.get("x-browser-id")
  if (!browserId) {
    return NextResponse.json({ error: "Missing X-Browser-Id header" }, { status: 400 })
  }

  const favorites = getFavorites(browserId)
  const history = getWatchHistory(browserId)
  const watchedIds = getWatchedIds(browserId)

  // Source IDs: favorites (up to 5) + last 3 watched
  const sourceIds: number[] = [
    ...favorites.map((f) => f.tmdbId),
    ...history.slice(-3).map((h) => h.tmdbId),
  ]
  const uniqueSourceIds = [...new Set(sourceIds)].slice(0, 8)
  if (uniqueSourceIds.length === 0) {
    return NextResponse.json([])
  }

  const seen = new Set<number>()
  const results: TmdbResult[] = []

  for (const id of uniqueSourceIds) {
    try {
      const { results: recs } = await getRecommendations(id, "movie")
      for (const r of recs) {
        if (seen.has(r.id)) continue
        seen.add(r.id)
        if (!watchedIds.includes(r.id) && !favorites.some((f) => f.tmdbId === r.id)) {
          results.push(r)
        }
      }
    } catch {
      // skip failed lookups
    }
  }

  results.sort((a, b) => b.vote_average - a.vote_average)
  return NextResponse.json(results.slice(0, 20))
}
