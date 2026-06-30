import Link from "next/link"
import { getTvDetails, getRecommendations, imageUrl, backdropUrl } from "@/lib/tmdb"
import { WatchedToggle } from "@/components/WatchedToggle"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { Badge } from "@/components/ui/badge"
import { Calendar, Star, Tv } from "lucide-react"

interface TvPageProps {
  params: Promise<{ id: string }>
}

export default async function TvPage({ params }: TvPageProps) {
  const { id } = await params
  const show = await getTvDetails(Number(id))
  const similar = await getRecommendations(show.id, "tv")
  const poster = imageUrl(show.poster_path, "w342")
  const backdrop = backdropUrl(show.backdrop_path)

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
              alt={show.name}
              className="w-full max-w-[300px] rounded-lg shadow-xl md:w-[300px]"
            />
          ) : (
            <div className="flex h-[450px] w-[300px] items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Tv className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold">{show.name}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {show.first_air_date && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {show.first_air_date}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-primary" />
              {show.vote_average.toFixed(1)}
            </span>
            <span>{show.number_of_seasons} seasons</span>
            <span>{show.number_of_episodes} episodes</span>
            <Badge variant="outline">{show.status}</Badge>
          </div>

          <div className="flex flex-wrap gap-2">
            {show.genres.map((g) => (
              <Badge key={g.id} variant="secondary">{g.name}</Badge>
            ))}
          </div>

          {show.overview && (
            <div>
              <h2 className="mb-2 text-lg font-semibold">Overview</h2>
              <p className="leading-relaxed text-muted-foreground">{show.overview}</p>
            </div>
          )}
          <WatchedToggle tmdbId={show.id} type="tv" title={show.name} />
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">Seasons</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {show.seasons
            .filter((s) => s.season_number > 0)
            .map((season) => (
              <Link
                key={season.id}
                href={`/tv/${show.id}/season/${season.season_number}`}
                className="group rounded-lg border bg-card p-4 transition-colors hover:border-primary/50"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-14 shrink-0 overflow-hidden rounded bg-muted">
                    {season.poster_path ? (
                      <img src={imageUrl(season.poster_path, "w185")!} alt={season.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        <Tv className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold group-hover:text-primary">{season.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {season.episode_count} episodes
                      {season.air_date ? ` • ${season.air_date.slice(0, 4)}` : ""}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </section>

      <RecommendationsRow title="Similar Shows" items={similar.results} />
    </div>
  )
}
