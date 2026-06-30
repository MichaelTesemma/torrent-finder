import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { imageUrl } from "@/lib/tmdb"
import { Film, Tv } from "lucide-react"
import { FavoriteButton } from "@/components/FavoriteButton"
import type { TmdbResult, TmdbMovie, TmdbTvShow } from "@/lib/types"

function isMovie(result: TmdbResult): result is TmdbMovie {
  return result.media_type === "movie"
}

export function MovieCard({ result }: { result: TmdbResult }) {
  const title = isMovie(result) ? result.title : (result as TmdbTvShow).name
  const date = isMovie(result) ? result.release_date : (result as TmdbTvShow).first_air_date
  const year = date ? date.slice(0, 4) : "N/A"
  const href = isMovie(result) ? `/movie/${result.id}` : `/tv/${result.id}`
  const poster = imageUrl(result.poster_path, "w342")
  const rating = result.vote_average.toFixed(1)

  return (
    <Link href={href} className="group block">
      <Card className="overflow-hidden border-0 bg-card transition-all duration-200 hover:ring-1 hover:ring-primary/50 hover:shadow-lg hover:shadow-primary/5">
        <div className="aspect-[2/3] relative overflow-hidden bg-muted">
          {poster ? (
            <img
              src={poster}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              {isMovie(result) ? <Film className="h-12 w-12" /> : <Tv className="h-12 w-12" />}
            </div>
          )}
          <div className="absolute top-2 right-2 flex gap-1">
            <FavoriteButton
              tmdbId={result.id}
              title={title}
              posterPath={result.poster_path}
              className="bg-background/60 backdrop-blur-sm"
            />
            <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
              ★ {rating}
            </Badge>
          </div>
        </div>
        <CardContent className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium leading-tight">{title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {year}
                {isMovie(result) ? " • Movie" : " • TV"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
