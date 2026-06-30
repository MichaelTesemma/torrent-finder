const YTS_BASE = "https://yts.mx/api/v2"

interface YtsMovie {
  id: number
  title: string
  year: number
  imdb_code: string
  torrents: YtsTorrent[]
}

interface YtsTorrent {
  url: string
  hash: string
  quality: string
  type: string
  seeds: number
  peers: number
  size: string
  size_bytes: number
}

interface YtsResponse {
  data?: {
    movies?: YtsMovie[]
  }
}

export async function searchYts(imdbId: string): Promise<
  { title: string; magnet: string; seeders: number; leechers: number; size: number; quality: string; tracker: string; publishDate: string }[]
> {
  try {
    const res = await fetch(`${YTS_BASE}/movie_details.json?imdb_id=${imdbId}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []
    const json: YtsResponse = await res.json()
    if (!json.data?.movies?.length) return []
    const movie = json.data.movies[0]

    return movie.torrents.map((t) => ({
      title: `${movie.title} (${movie.year}) ${t.quality}`,
      magnet: `magnet:?xt=urn:btih:${t.hash}&tr=${encodeURIComponent("udp://tracker.opentrackr.org:1337/announce")}&tr=${encodeURIComponent("udp://tracker.openbittorrent.com:6969/announce")}&tr=${encodeURIComponent("wss://tracker.btorrent.xyz")}&tr=${encodeURIComponent("wss://tracker.openwebtorrent.com")}`,
      seeders: t.seeds,
      leechers: t.peers,
      size: t.size_bytes,
      quality: normalizeQuality(t.quality),
      tracker: "YTS",
      publishDate: "",
    }))
  } catch {
    return []
  }
}

function normalizeQuality(q: string): string {
  const lower = q.toLowerCase()
  if (lower.includes("2160p") || lower.includes("4k")) return "4K"
  if (lower.includes("1080p")) return "1080p"
  if (lower.includes("720p")) return "720p"
  return q
}
