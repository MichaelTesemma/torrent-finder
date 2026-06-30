import { Suspense } from "react"
import { SearchBar } from "@/components/SearchBar"
import { MediaGrid } from "@/components/MediaGrid"
import { GenrePills } from "@/components/GenrePills"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { HomeClient } from "@/components/HomeClient"
import { FavoritesWatched } from "@/components/FavoritesWatched"
import { getTrending, getTopRated, getNowPlaying, getPopular, getUpcoming } from "@/lib/tmdb"

const CATEGORIES = [
  { title: "Trending Today", fetch: () => getTrending("day") },
  { title: "Popular Movies", fetch: () => getPopular("movie") },
  { title: "Popular TV Shows", fetch: () => getPopular("tv") },
  { title: "Top Rated Movies", fetch: () => getTopRated("movie") },
  { title: "Top Rated TV Shows", fetch: () => getTopRated("tv") },
  { title: "Now Playing", fetch: () => getNowPlaying() },
  { title: "Upcoming", fetch: () => getUpcoming() },
  { title: "Trending TV", fetch: () => getTrending("day", "tv") },
] as const

export default async function HomePage() {
  const sections = await Promise.all(
    CATEGORIES.map(async (cat) => {
      try {
        const data = await cat.fetch()
        return { title: cat.title, items: data.results }
      } catch {
        return { title: cat.title, items: [] }
      }
    })
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <section className="flex flex-col items-center gap-6 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Find your next{" "}
          <span className="text-primary">watch</span>
        </h1>
        <p className="max-w-lg text-muted-foreground">
          Search movies and TV shows, find high-quality torrents, and start watching.
        </p>
        <SearchBar />
      </section>

      <HomeClient />

      <section className="py-8">
        <h2 className="mb-4 text-xl font-semibold">Browse by genre</h2>
        <Suspense fallback={<div className="h-8" />}>
          <GenrePills />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <FavoritesWatched />
      </Suspense>

      {sections.map((section) => (
        <section key={section.title} className="py-8">
          <h2 className="mb-4 text-xl font-semibold">{section.title}</h2>
          <MediaGrid items={section.items} />
        </section>
      ))}
    </div>
  )
}
