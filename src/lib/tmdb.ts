const TMDB_BASE = "https://api.themoviedb.org/3"
const TMDB_IMAGE = "https://image.tmdb.org/t/p"

function getKey(): string {
  const key = process.env.TMDB_API_KEY
  if (!key) throw new Error("TMDB_API_KEY is not set")
  return key
}

async function tmdbFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`)
  url.searchParams.set("api_key", getKey())
  url.searchParams.set("language", "en-US")
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v)
    }
  }
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`)
  return res.json()
}

export function imageUrl(path: string | null, size: string = "w500"): string | null {
  if (!path) return null
  return `${TMDB_IMAGE}/${size}${path}`
}

export function backdropUrl(path: string | null): string | null {
  return imageUrl(path, "original")
}

export async function searchMulti(query: string, page = 1) {
  return tmdbFetch<{
    results: import("./types").TmdbResult[]
    total_results: number
    total_pages: number
  }>("/search/multi", { query, page: String(page) })
}

export async function getTrending(
  timeWindow: "day" | "week" = "day",
  mediaType: "all" | "movie" | "tv" = "all"
) {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>(
    `/trending/${mediaType}/${timeWindow}`
  )
  return {
    results: data.results.map((r) => ({
      ...r,
      media_type: mediaType === "all" ? r.media_type || "movie" : mediaType,
    })) as import("./types").TmdbResult[],
  }
}

export async function getGenres(type: "movie" | "tv") {
  return tmdbFetch<{ genres: import("./types").TmdbGenre[] }>(
    `/genre/${type}/list`
  )
}

export async function getMovieDetails(id: number) {
  return tmdbFetch<import("./types").MovieDetails>(
    `/movie/${id}`,
    { append_to_response: "credits,external_ids" }
  )
}

export async function getTvDetails(id: number) {
  return tmdbFetch<import("./types").TvShowDetails>(
    `/tv/${id}`,
    { append_to_response: "credits,external_ids" }
  )
}

export async function getSeasonDetails(showId: number, seasonNum: number) {
  return tmdbFetch<{
    episodes: import("./types").TmdbEpisode[]
    name: string
    season_number: number
  }>(`/tv/${showId}/season/${seasonNum}`)
}

export async function getEpisodeDetails(
  showId: number,
  seasonNum: number,
  episodeNum: number
) {
  return tmdbFetch<import("./types").TmdbEpisode>(
    `/tv/${showId}/season/${seasonNum}/episode/${episodeNum}`
  )
}

export async function getTopRated(type: "movie" | "tv" = "movie") {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>(`/${type}/top_rated`)
  return {
    results: data.results.map((r) => ({ ...r, media_type: type })) as import("./types").TmdbResult[],
  }
}

export async function getNowPlaying() {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>("/movie/now_playing")
  return {
    results: data.results.map((r) => ({ ...r, media_type: "movie" })) as import("./types").TmdbResult[],
  }
}

export async function getPopular(type: "movie" | "tv" = "movie") {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>(`/${type}/popular`)
  return {
    results: data.results.map((r) => ({ ...r, media_type: type })) as import("./types").TmdbResult[],
  }
}

export async function getUpcoming() {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>("/movie/upcoming")
  return {
    results: data.results.map((r) => ({ ...r, media_type: "movie" })) as import("./types").TmdbResult[],
  }
}

export async function getRecommendations(id: number, type: "movie" | "tv") {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>(`/${type}/${id}/recommendations`)
  return {
    results: data.results.map((r) => ({ ...r, media_type: type })) as import("./types").TmdbResult[],
  }
}

export async function getSimilar(id: number, type: "movie" | "tv") {
  const data = await tmdbFetch<{ results: Record<string, unknown>[] }>(`/${type}/${id}/similar`)
  return {
    results: data.results.map((r) => ({ ...r, media_type: type })) as import("./types").TmdbResult[],
  }
}

export async function discoverMovies(params?: {
  genre?: string
  year?: string
  sort_by?: string
  page?: number
}) {
  const searchParams: Record<string, string> = {
    sort_by: params?.sort_by ?? "popularity.desc",
    page: String(params?.page ?? 1),
  }
  if (params?.genre) searchParams.with_genres = params.genre
  if (params?.year) searchParams.year = params.year
  return tmdbFetch<{
    results: import("./types").TmdbMovie[]
    total_pages: number
    total_results: number
  }>("/discover/movie", searchParams)
}

export async function discoverTv(params?: {
  genre?: string
  year?: string
  sort_by?: string
  page?: number
}) {
  const searchParams: Record<string, string> = {
    sort_by: params?.sort_by ?? "popularity.desc",
    page: String(params?.page ?? 1),
  }
  if (params?.genre) searchParams.with_genres = params.genre
  if (params?.year) searchParams.first_air_date_year = params.year
  return tmdbFetch<{
    results: import("./types").TmdbTvShow[]
    total_pages: number
    total_results: number
  }>("/discover/tv", searchParams)
}
