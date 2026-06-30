"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import type { TmdbGenre } from "@/lib/types"

const MOVIE_GENRES: TmdbGenre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
]

export function GenrePills() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeGenre = searchParams.get("genre")

  return (
    <div className="flex flex-wrap gap-2">
      {MOVIE_GENRES.map((genre) => (
        <button
          key={genre.id}
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString())
            if (activeGenre === String(genre.id)) {
              params.delete("genre")
            } else {
              params.set("genre", String(genre.id))
            }
            params.set("type", searchParams.get("type") ?? "all")
            router.push(`/search?${params.toString()}`)
          }}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            activeGenre === String(genre.id)
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          {genre.name}
        </button>
      ))}
    </div>
  )
}
