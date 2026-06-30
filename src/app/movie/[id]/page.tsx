import { getMovieDetails, getRecommendations, imageUrl, backdropUrl } from "@/lib/tmdb"
import { TorrentSearch } from "@/components/TorrentSearch"
import { WatchedToggle } from "@/components/WatchedToggle"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Star } from "lucide-react"

interface MoviePageProps {
  params: Promise<{ id: string }>
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params
  const movie = await getMovieDetails(Number(id))
  const similar = await getRecommendations(movie.id, "movie")
  const poster = imageUrl(movie.poster_path, "w342")
  const backdrop = backdropUrl(movie.backdrop_path)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {backdrop && (
        <div className="absolute inset-0 -z-10 h-[50vh] overflow-hidden">
          <img src={backdrop} alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 to-background" />
        </div>
      )}

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="shrink-0">
          {poster ? (
            <img
              src={poster}
              alt={movie.title}
              className="w-full max-w-[300px] rounded-lg shadow-xl md:w-[300px]"
            />
          ) : (
            <div className="flex h-[450px] w-[300px] items-center justify-center rounded-lg bg-muted text-muted-foreground">
              No poster
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold">{movie.title}</h1>
            {movie.tagline && (
              <p className="mt-1 text-lg italic text-muted-foreground">{movie.tagline}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {movie.release_date && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {movie.release_date}
              </span>
            )}
            {movie.runtime > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
              </span>
            )}
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-primary" />
              {movie.vote_average.toFixed(1)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <Badge key={g.id} variant="secondary">{g.name}</Badge>
            ))}
          </div>

          {movie.overview && (
            <div>
              <h2 className="mb-2 text-lg font-semibold">Overview</h2>
              <p className="leading-relaxed text-muted-foreground">{movie.overview}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <TorrentSearch imdbId={movie.external_ids?.imdb_id} type="movie" title={movie.title} />
            <WatchedToggle tmdbId={movie.id} type="movie" title={movie.title} />
          </div>
        </div>
      </div>

      {movie.credits?.cast && movie.credits.cast.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Cast</h2>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {movie.credits.cast.slice(0, 10).map((person) => (
              <div key={person.id} className="shrink-0 text-center">
                <div className="mx-auto mb-2 h-20 w-20 overflow-hidden rounded-full bg-muted">
                  {person.profile_path ? (
                    <img src={imageUrl(person.profile_path, "w185")!} alt={person.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">?</div>
                  )}
                </div>
                <p className="text-sm font-medium">{person.name}</p>
                <p className="text-xs text-muted-foreground">{person.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <RecommendationsRow title="Similar Movies" items={similar.results} />
    </div>
  )
}
