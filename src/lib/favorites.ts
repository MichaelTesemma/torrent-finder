import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data", "favorites")

export interface FavoriteItem {
  tmdbId: number
  title: string
  posterPath: string | null
}

function filePath(browserId: string): string {
  return path.join(DATA_DIR, `${browserId}.json`)
}

export function getFavorites(browserId: string): FavoriteItem[] {
  try {
    const fp = filePath(browserId)
    if (!fs.existsSync(fp)) return []
    return JSON.parse(fs.readFileSync(fp, "utf-8"))
  } catch {
    return []
  }
}

export function setFavorites(browserId: string, items: FavoriteItem[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(filePath(browserId), JSON.stringify(items, null, 2))
}

export function getFavoriteIds(browserId: string): number[] {
  return getFavorites(browserId).map((f) => f.tmdbId)
}
