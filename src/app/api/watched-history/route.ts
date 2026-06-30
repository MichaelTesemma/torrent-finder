import { NextRequest, NextResponse } from "next/server"
import { getWatchHistory } from "@/lib/watch-history"
import { getMovieDetails, getTvDetails } from "@/lib/tmdb"
import type { TmdbResult } from "@/lib/types"

export async function GET(req: NextRequest) {
  const browserId = req.headers.get("x-browser-id")
  if (!browserId) {
    return NextResponse.json({ error: "Missing X-Browser-Id header" }, { status: 400 })
  }

  const history = getWatchHistory(browserId)
  const recent = history.slice(-30).reverse()

  const items = await Promise.all(
    recent.map(async (entry): Promise<TmdbResult | null> => {
      try {
        if (entry.type === "movie") {
          const d = await getMovieDetails(entry.tmdbId)
          return {
            id: d.id,
            title: d.title,
            poster_path: d.poster_path,
            backdrop_path: d.backdrop_path,
            overview: d.overview,
            release_date: d.release_date,
            vote_average: d.vote_average,
            genre_ids: d.genres.map((g: { id: number }) => g.id),
            media_type: "movie",
          }
        } else {
          const d = await getTvDetails(entry.tmdbId)
          return {
            id: d.id,
            name: d.name,
            poster_path: d.poster_path,
            backdrop_path: d.backdrop_path,
            overview: d.overview,
            first_air_date: d.first_air_date,
            vote_average: d.vote_average,
            genre_ids: d.genres.map((g: { id: number }) => g.id),
            media_type: "tv",
          }
        }
      } catch {
        return null
      }
    })
  )

  return NextResponse.json(items.filter(Boolean))
}
