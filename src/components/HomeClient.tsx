"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { FavoritesPicker } from "@/components/FavoritesPicker"
import { BecauseYouWatched } from "@/components/BecauseYouWatched"
import { RecommendationsRow } from "@/components/RecommendationsRow"
import { getBrowserId } from "@/lib/browser-id"
import type { TmdbResult } from "@/lib/types"

export function HomeClient() {
  const [hasFavorites, setHasFavorites] = useState<boolean | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [recs, setRecs] = useState<TmdbResult[]>([])

  useEffect(() => {
    const browserId = getBrowserId()
    if (!browserId) return
    const check = async () => {
      try {
        const [favRes, recRes] = await Promise.all([
          fetch("/api/favorites", { headers: { "X-Browser-Id": browserId } }),
          fetch("/api/recommendations", { headers: { "X-Browser-Id": browserId } }),
        ])
        if (favRes.ok) {
          const data = await favRes.json()
          setHasFavorites(Array.isArray(data) && data.length > 0)
        }
        if (recRes.ok) {
          const data = await recRes.json()
          if (Array.isArray(data)) setRecs(data)
        }
      } catch {
        setHasFavorites(false)
      }
    }
    check()
  }, [])

  const handleSaved = () => {
    setHasFavorites(true)
  }

  if (hasFavorites === null) return <div className="h-8" />

  return (
    <>
      {hasFavorites === false && (
        <section className="flex flex-col items-center gap-4 rounded-lg border bg-card/50 py-12 text-center">
          <h2 className="text-2xl font-bold">Welcome!</h2>
          <p className="max-w-md text-muted-foreground">
            Pick your favorite movies to get personalized recommendations.
          </p>
          <Button size="lg" onClick={() => setPickerOpen(true)}>
            Get Started
          </Button>
        </section>
      )}

      {recs.length > 0 && <RecommendationsRow title="Recommended for You" items={recs} />}

      <BecauseYouWatched />

      <FavoritesPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSaved={handleSaved} />
    </>
  )
}
