import { Suspense } from "react"
import { SearchBar } from "@/components/SearchBar"
import { MediaGrid } from "@/components/MediaGrid"
import { GenrePills } from "@/components/GenrePills"
import { searchMulti, discoverMovies, discoverTv } from "@/lib/tmdb"
import type { TmdbResult } from "@/lib/types"

interface SearchPageProps {
  searchParams: Promise<{
    q?: string
    type?: string
    genre?: string
    year?: string
    page?: string
  }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q?.trim()
  const type = params.type ?? "all"
  const genre = params.genre
  const year = params.year
  const page = Number(params.page) || 1

  let results: TmdbResult[] = []
  let totalResults = 0

  if (query) {
    const data = await searchMulti(query, page)
    results = type === "all"
      ? data.results
      : data.results.filter((r) => r.media_type === type)
    totalResults = data.total_results
  } else if (genre || year) {
    const movieResults = await discoverMovies({ genre, year, page })
    const tvResults = await discoverTv({ genre, year, page })
    results = [
      ...movieResults.results.map((r) => ({ ...r, media_type: "movie" as const })),
      ...tvResults.results.map((r) => ({ ...r, media_type: "tv" as const })),
    ].sort((a, b) => b.vote_average - a.vote_average)
    totalResults = results.length
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <section className="mb-8 flex flex-col items-center gap-4">
        <SearchBar />
      </section>

      <section className="mb-8">
        <Suspense fallback={<div className="h-8" />}>
          <GenrePills />
        </Suspense>
      </section>

      <section>
        {query && (
          <h2 className="mb-4 text-lg text-muted-foreground">
            Results for &ldquo;{query}&rdquo; ({totalResults} found)
          </h2>
        )}
        {results.length > 0 ? (
          <MediaGrid items={results} />
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            {query ? "No results found. Try a different search." : "Select a genre or search to get started."}
          </div>
        )}
      </section>
    </div>
  )
}
