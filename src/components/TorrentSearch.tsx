"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { TorrentModal } from "@/components/TorrentModal"
import { Download } from "lucide-react"
import type { TorrentResult } from "@/lib/types"

interface TorrentSearchProps {
  imdbId: string | null
  type: "movie" | "series"
  title: string
  season?: number
  episode?: number
}

export function TorrentSearch({ imdbId, type, title, season, episode }: TorrentSearchProps) {
  const [open, setOpen] = useState(false)
  const [torrents, setTorrents] = useState<TorrentResult[]>([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!imdbId) return
    setOpen(true)
    setLoading(true)
    try {
      const searchType = type === "series" ? "tv" : "movie"
      let query = title
      if (type === "series" && season !== undefined) {
        query += ` S${String(season).padStart(2, "0")}`
        if (episode !== undefined) {
          query += `E${String(episode).padStart(2, "0")}`
        }
      }
      const res = await fetch(`/api/torrents?q=${encodeURIComponent(query)}&type=${searchType}`)
      if (res.ok) {
        const data = await res.json()
        setTorrents(data)
      }
    } catch {
      setTorrents([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={handleSearch} size="lg" className="mt-2 w-full sm:w-auto" disabled={!imdbId}>
        <Download className="mr-2 h-5 w-5" />
        {imdbId ? "Find Torrents" : "No IMDB ID available"}
      </Button>
      <TorrentModal
        open={open}
        onOpenChange={setOpen}
        title={title}
        torrents={torrents}
        loading={loading}
      />
    </>
  )
}
