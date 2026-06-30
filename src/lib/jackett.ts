import type { TorrentResult, TorrentByQuality } from "./types"

const TORRENTIO_BASE = "https://torrentio.strem.fun"

interface TorrentioStream {
  name: string
  title: string
  infoHash: string
  fileIdx?: number
  behaviorHints?: {
    filename?: string
    bingeGroup?: string
  }
}

interface TorrentioResponse {
  streams: TorrentioStream[]
}

export async function searchByImdb(
  imdbId: string,
  type: "movie" | "series",
  season?: number,
  episode?: number
): Promise<TorrentResult[]> {
  let path: string
  if (type === "series" && season !== undefined && episode !== undefined) {
    path = `series/${imdbId}:${season}:${episode}.json`
  } else {
    path = `${type}/${imdbId}.json`
  }
  const url = `${TORRENTIO_BASE}/stream/${path}`
  const res = await fetch(url)
  if (!res.ok) return []

  const data: TorrentioResponse = await res.json()
  return (data.streams ?? []).map(normalizeTorrent)
}

const TRACKERS = [
  // WebSocket trackers (TLS — hard for ISPs to block, critical for metadata resolution)
  "wss://tracker.btorrent.xyz",
  "wss://tracker.openwebtorrent.com",
  "wss://tracker.fastcast.nz",
  "wss://tracker.files.fm:7073/announce",
  "wss://spacetradersapi.duckdns.org:443/announce",
  // HTTP/HTTPS trackers
  "https://tracker.bt-hash.com:443/announce",
  "http://tracker.bittor.pw:1337/announce",
  // UDP trackers (fallback if unblocked)
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://tracker.openbittorrent.com:6969/announce",
  "udp://tracker.torrent.eu.org:451/announce",
  "udp://open.demonii.com:1337/announce",
  "udp://exodus.desync.com:6969/announce",
]

function buildMagnet(infoHash: string): string {
  const trs = TRACKERS.map((t) => `tr=${encodeURIComponent(t)}`).join("&")
  return `magnet:?xt=urn:btih:${infoHash}&${trs}`
}

function normalizeTorrent(stream: TorrentioStream): TorrentResult {
  const quality = extractQuality(stream.name)
  const magnet = buildMagnet(stream.infoHash)
  const { seeders, leechers, size, tracker } = parseTitle(stream.title)
  const filename = stream.behaviorHints?.filename ?? extractFilename(stream.title)

  return {
    title: filename,
    magnet,
    seeders,
    leechers,
    size: parseSize(size),
    quality,
    tracker,
    publishDate: "",
  }
}

function extractQuality(name: string): string {
  const parts = name.split("\n")
  const qual = parts[parts.length - 1]?.trim() ?? ""
  const lower = qual.toLowerCase()
  if (lower.includes("2160p") || lower.includes("4k") || lower.includes("uhd")) return "4K"
  if (lower.includes("1080p") || lower.includes("fullhd") || lower.includes("fhd")) return "1080p"
  if (lower.includes("720p") || lower.includes("hd")) return "720p"
  if (lower.includes("480p") || lower.includes("dvdrip") || lower.includes("dvd")) return "480p"
  if (lower.includes("3d")) return "3D"
  if (lower.includes("bdrip") || lower.includes("brrip")) return "BDRip"
  return qual || "SD"
}

function parseTitle(title: string): {
  seeders: number
  leechers: number
  size: string
  tracker: string
} {
  const lines = title.split("\n")
  const metaLine = lines.find((l) => l.includes("👤") || l.includes("💾"))

  if (!metaLine) return { seeders: 0, leechers: 0, size: "0", tracker: "unknown" }

  const seeders = extractNumberAfter(metaLine, "👤")
  const size = extractStringAfter(metaLine, "💾")
  const tracker = extractStringAfter(metaLine, "⚙️") || "unknown"

  return { seeders, leechers: 0, size, tracker }
}

function extractNumberAfter(text: string, emoji: string): number {
  const idx = text.indexOf(emoji)
  if (idx === -1) return 0
  const after = text.slice(idx + emoji.length).trim()
  const match = after.match(/^[\d,]+/)
  return match ? parseInt(match[0].replace(/,/g, ""), 10) : 0
}

function extractStringAfter(text: string, emoji: string): string {
  const idx = text.indexOf(emoji)
  if (idx === -1) return ""
  const after = text.slice(idx + emoji.length).trim()
  const match = after.match(/^[\d.]+/)
  if (emoji === "💾" && match) return match[0]
  if (emoji === "⚙️") {
    const parts = after.split(/\s+/)
    return parts[0] || ""
  }
  return ""
}

function extractFilename(title: string): string {
  const lines = title.split("\n")
  return lines[0] || "Unknown"
}

function parseSize(sizeStr: string): number {
  if (!sizeStr) return 0
  const match = sizeStr.match(/^([\d.]+)\s*(GB|MB|KB|B)?$/i)
  if (!match) return 0
  const num = parseFloat(match[1])
  const unit = (match[2] ?? "GB").toUpperCase()
  const multipliers: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
    TB: 1024 * 1024 * 1024 * 1024,
  }
  return Math.round(num * (multipliers[unit] ?? multipliers["GB"]))
}

export function groupByQuality(torrents: TorrentResult[]): TorrentByQuality[] {
  const groups = new Map<string, TorrentResult[]>()
  for (const t of torrents) {
    const existing = groups.get(t.quality) ?? []
    existing.push(t)
    groups.set(t.quality, existing)
  }
  return Array.from(groups.entries())
    .map(([quality, items]) => ({
      quality,
      torrents: items.sort((a, b) => b.seeders - a.seeders),
      best: items.sort((a, b) => b.seeders - a.seeders)[0],
    }))
    .sort((a, b) => {
      const order = ["4K", "1080p", "720p", "480p", "SD", "3D", "BDRip"]
      return order.indexOf(a.quality) - order.indexOf(b.quality)
    })
}

export function formatSize(bytes: number): string {
  if (bytes === 0) return "Unknown"
  const units = ["B", "KB", "MB", "GB", "TB"]
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024
    i++
  }
  return `${size.toFixed(1)} ${units[i]}`
}
