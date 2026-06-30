import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data", "history")

export interface WatchEvent {
  tmdbId: number
  type: "movie" | "tv"
  title: string
  timestamp: string
}

function filePath(browserId: string): string {
  return path.join(DATA_DIR, `${browserId}.json`)
}

export function getWatchHistory(browserId: string): WatchEvent[] {
  try {
    const fp = filePath(browserId)
    if (!fs.existsSync(fp)) return []
    return JSON.parse(fs.readFileSync(fp, "utf-8"))
  } catch {
    return []
  }
}

export function addWatchEvent(
  browserId: string,
  event: { tmdbId: number; type: "movie" | "tv"; title: string }
): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const history = getWatchHistory(browserId)
  history.push({ ...event, timestamp: new Date().toISOString() })
  fs.writeFileSync(filePath(browserId), JSON.stringify(history, null, 2))
}

export function getWatchedIds(browserId: string): number[] {
  return [...new Set(getWatchHistory(browserId).map((e) => e.tmdbId))]
}

export function isWatched(browserId: string, tmdbId: number): boolean {
  return getWatchedIds(browserId).includes(tmdbId)
}
