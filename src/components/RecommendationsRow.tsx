import { MovieCard } from "@/components/MovieCard"
import type { TmdbResult } from "@/lib/types"

interface RecommendationsRowProps {
  title: string
  items: TmdbResult[]
}

export function RecommendationsRow({ title, items }: RecommendationsRowProps) {
  if (!items.length) return null

  return (
    <section className="py-8">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={`${item.media_type}-${item.id}`} className="w-[160px] shrink-0 sm:w-[180px]">
            <MovieCard result={item} />
          </div>
        ))}
      </div>
    </section>
  )
}
