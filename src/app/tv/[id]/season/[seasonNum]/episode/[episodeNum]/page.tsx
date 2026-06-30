import Link from "next/link"
import { getTvDetails, getEpisodeDetails, imageUrl } from "@/lib/tmdb"
import { TorrentSearch } from "@/components/TorrentSearch"
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"

interface EpisodePageProps {
  params: Promise<{ id: string; seasonNum: string; episodeNum: string }>
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { id, seasonNum: sn, episodeNum: en } = await params
  const showId = Number(id)
  const seasonNum = Number(sn)
  const episodeNum = Number(en)

  const [show, ep] = await Promise.all([
    getTvDetails(showId),
    getEpisodeDetails(showId, seasonNum, episodeNum),
  ])

  const still = imageUrl(ep.still_path, "w780")
  const query = `${show.name} S${String(seasonNum).padStart(2, "0")}E${String(episodeNum).padStart(2, "0")}`

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {still && (
        <div className="absolute inset-0 -z-10 h-[40vh] overflow-hidden">
          <img src={still} alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 to-background" />
        </div>
      )}

      <div className="mb-6">
        <Link
          href={`/tv/${showId}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {show.name}
        </Link>
        <span className="mx-2 text-muted-foreground">/</span>
        <Link
          href={`/tv/${showId}/season/${seasonNum}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Season {seasonNum}
        </Link>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold">
            {ep.episode_number}. {ep.name}
          </h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
            {ep.air_date && <span>{ep.air_date}</span>}
            <Badge variant="outline">
              <Star className="mr-1 h-3 w-3 text-primary" />
              {ep.vote_average.toFixed(1)}
            </Badge>
            <span className="text-muted-foreground">{query}</span>
          </div>
        </div>

        {ep.overview && (
          <p className="leading-relaxed text-muted-foreground">{ep.overview}</p>
        )}

        {still && (
          <img
            src={still}
            alt={ep.name}
            className="w-full max-w-2xl rounded-lg"
          />
        )}

        <TorrentSearch imdbId={show.external_ids?.imdb_id} type="series" title={show.name} season={seasonNum} episode={episodeNum} />
      </div>
    </div>
  )
}
