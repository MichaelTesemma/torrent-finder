import type { TorrentResult, TorrentByQuality } from "@/lib/types"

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
