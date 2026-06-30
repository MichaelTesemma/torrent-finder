"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { getBrowserId } from "@/lib/browser-id"

interface WatchedToggleProps {
  tmdbId: number
  type: "movie" | "tv"
  title: string
}

export function WatchedToggle({ tmdbId, type, title }: WatchedToggleProps) {
  const [watched, setWatched] = useState(false)

  const handleClick = async () => {
    await fetch("/api/track-watch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Browser-Id": getBrowserId(),
      },
      body: JSON.stringify({ tmdbId, type, title }),
    })
    setWatched(true)
  }

  if (watched) {
    return (
      <Button variant="secondary" size="sm" disabled className="gap-2">
        <Eye className="h-4 w-4" />
        Watched
      </Button>
    )
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} className="gap-2">
      <Eye className="h-4 w-4" />
      Mark as watched
    </Button>
  )
}
