import Link from "next/link"
import { getTvDetails, getSeasonDetails, imageUrl } from "@/lib/tmdb"
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"

interface SeasonPageProps {
  params: Promise<{ id: string; seasonNum: string }>
}

export default async function SeasonPage({ params }: SeasonPageProps) {
  const { id, seasonNum: sn } = await params
  const showId = Number(id)
  const seasonNum = Number(sn)
  const [show, season] = await Promise.all([
    getTvDetails(showId),
    getSeasonDetails(showId, seasonNum),
  ])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <Link
          href={`/tv/${showId}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {show.name}
        </Link>
        <h1 className="mt-1 text-2xl font-bold">{season.name}</h1>
      </div>

      <div className="space-y-3">
        {season.episodes.map((episode) => (
          <Link
            key={episode.id}
            href={`/tv/${showId}/season/${seasonNum}/episode/${episode.episode_number}`}
            className="flex items-start gap-4 rounded-lg border bg-card p-4 transition-colors hover:border-primary/50"
          >
            <div className="shrink-0">
              <div className="flex h-20 w-28 items-center justify-center overflow-hidden rounded bg-muted">
                {episode.still_path ? (
                  <img
                    src={imageUrl(episode.still_path, "w300")!}
                    alt={episode.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-muted-foreground">
                    {episode.episode_number}
                  </span>
                )}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">
                  {episode.episode_number}. {episode.name}
                </h3>
                <Badge variant="outline" className="shrink-0">
                  <Star className="mr-1 h-3 w-3 text-primary" />
                  {episode.vote_average.toFixed(1)}
                </Badge>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {episode.overview || "No overview available."}
              </p>
              {episode.air_date && (
                <p className="mt-1 text-xs text-muted-foreground">{episode.air_date}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
