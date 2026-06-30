import type { TorrentResult } from "@/lib/types"
import { searchTpb } from "./sources/tpb"

export { groupByQuality, formatSize } from "./grouping"

export interface SearchOptions {
  imdbId: string
  type: "movie" | "tv"
  title: string
  season?: number
  episode?: number
}

export async function searchTorrents(opts: SearchOptions): Promise<TorrentResult[]> {
  const results: TorrentResult[] = []

  // TPB handles both movies and TV
  const query = buildQuery(opts)
  const tpbResults = await searchTpb(query, opts.type)
  results.push(...tpbResults)

  // Deduplicate by infoHash (extracted from magnet)
  const seen = new Set<string>()
  return results.filter((r) => {
    const hash = extractInfoHash(r.magnet)
    if (!hash || seen.has(hash)) return false
    seen.add(hash)
    return true
  })
}

function buildQuery(opts: SearchOptions): string {
  let q = opts.title
  if (opts.type === "tv" && opts.season !== undefined) {
    q += ` S${String(opts.season).padStart(2, "0")}`
    if (opts.episode !== undefined) {
      q += `E${String(opts.episode).padStart(2, "0")}`
    }
  }
  // No year filter — current year (2026+) breaks all older movies
  return q
}

function extractInfoHash(magnet: string): string {
  const match = magnet.match(/btih:([a-fA-F0-9]+)/)
  return match ? match[1].toLowerCase() : ""
}
