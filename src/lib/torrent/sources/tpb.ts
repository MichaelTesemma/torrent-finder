const TPB_BASE = "https://apibay.org"

// Category mapping for TPB
const CATEGORIES = {
  movie: [201, 207, 211], // Movies, HD Movies, UHD Movies
  tv: [205, 208, 209],    // TV, HD TV, UHD TV
}

interface TpbTorrent {
  id: string
  name: string
  info_hash: string
  leechers: string
  seeders: string
  size: string
  num_files: string
  username: string
  added: string
  status: string
  category: string
  imdb: string
}

export async function searchTpb(
  query: string,
  type: "movie" | "tv",
): Promise<
  { title: string; magnet: string; seeders: number; leechers: number; size: number; quality: string; tracker: string; publishDate: string }[]
> {
  try {
    const cats = CATEGORIES[type].join(",")
    const res = await fetch(
      `${TPB_BASE}/q.php?q=${encodeURIComponent(query)}&cat=${cats}`,
      { signal: AbortSignal.timeout(8000) },
    )
    if (!res.ok) return []
    const data: TpbTorrent[] = await res.json()
    if (!Array.isArray(data)) return []

    return data
      .filter((t) => {
        const s = parseInt(t.seeders) || 0
        const size = parseInt(t.size) || 0
        return s > 0 && size > 0 && t.info_hash.length === 40
      })
      .map((t) => ({
        title: t.name,
        magnet: `magnet:?xt=urn:btih:${t.info_hash}&dn=${encodeURIComponent(t.name)}&tr=${encodeURIComponent("udp://tracker.opentrackr.org:1337/announce")}&tr=${encodeURIComponent("udp://tracker.openbittorrent.com:6969/announce")}&tr=${encodeURIComponent("wss://tracker.btorrent.xyz")}&tr=${encodeURIComponent("wss://tracker.openwebtorrent.com")}`,
        seeders: parseInt(t.seeders) || 0,
        leechers: parseInt(t.leechers) || 0,
        size: parseInt(t.size) || 0,
        quality: extractQuality(t.name),
        tracker: "TPB",
        publishDate: t.added,
      }))
  } catch {
    return []
  }
}

function extractQuality(name: string): string {
  const lower = name.toLowerCase()
  if (/\b2160p\b|\b4k\b|\buhd\b/.test(lower)) return "4K"
  if (/\b1080p\b|\bfhd\b|\bfullhd\b/.test(lower)) return "1080p"
  if (/\b720p\b|\bhd\b/.test(lower)) return "720p"
  if (/\b480p\b|\bdvdrip\b|\bdvd\b/.test(lower)) return "480p"
  if (/\b3d\b/.test(lower)) return "3D"
  return "SD"
}
