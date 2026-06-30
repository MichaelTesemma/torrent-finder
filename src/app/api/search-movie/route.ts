import { NextRequest, NextResponse } from "next/server"
import { searchMulti, getTopRated } from "@/lib/tmdb"

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")

  if (!query) {
    const [movies, tv] = await Promise.all([
      getTopRated("movie"),
      getTopRated("tv"),
    ])
    const combined = [...movies.results, ...tv.results]
      .sort((a, b) => b.vote_average - a.vote_average)
      .slice(0, 20)
    return NextResponse.json(combined)
  }

  const data = await searchMulti(query, 1)
  return NextResponse.json(data.results.slice(0, 10))
}
