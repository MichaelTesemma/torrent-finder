import { MovieCard } from "@/components/MovieCard"
import type { TmdbResult } from "@/lib/types"

interface MediaGridProps {
  items: TmdbResult[]
}

export function MediaGrid({ items }: MediaGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((item) => (
        <MovieCard key={`${item.media_type}-${item.id}`} result={item} />
      ))}
    </div>
  )
}
