"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Check, Loader2, Search, Film, Tv } from "lucide-react"
import { getBrowserId } from "@/lib/browser-id"
import { imageUrl } from "@/lib/tmdb"

interface SearchResult {
  id: number
  title: string
  poster_path: string | null
  media_type: string
}

interface FavoritesPickerProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function FavoritesPicker({ open, onClose, onSaved }: FavoritesPickerProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [selected, setSelected] = useState<Map<number, SearchResult>>(new Map())
  const [searching, setSearching] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(`/api/search-movie?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.map((r: Record<string, unknown>) => ({
            id: r.id as number,
            title: (r.title || r.name || "") as string,
            poster_path: (r.poster_path || null) as string | null,
            media_type: (r.media_type || "movie") as string,
          })))
        }
      } catch {
        setResults([])
      }
      setSearching(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  // Load top picks on mount
  useEffect(() => {
    const loadTopPicks = async () => {
      try {
        const res = await fetch("/api/search-movie")
        if (res.ok) {
          const data = await res.json()
          setResults(data.map((r: Record<string, unknown>) => ({
            id: r.id as number,
            title: (r.title || r.name || "") as string,
            poster_path: (r.poster_path || null) as string | null,
            media_type: (r.media_type || "movie") as string,
          })))
        }
      } catch {
        // silent
      }
    }
    loadTopPicks()
  }, [])

  const toggleSelect = (item: SearchResult) => {
    setSelected((prev) => {
      const next = new Map(prev)
      if (next.has(item.id)) {
        next.delete(item.id)
      } else {
        next.set(item.id, item)
      }
      return next
    })
  }

  const handleSave = async () => {
    setSaving(true)
    const items = Array.from(selected.values()).map((s) => ({
      tmdbId: s.id,
      title: s.title,
      posterPath: s.poster_path,
    }))
    await fetch("/api/favorites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Browser-Id": getBrowserId(),
      },
      body: JSON.stringify({ items }),
    })
    setSaving(false)
    onSaved()
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="mx-4 w-full max-w-lg rounded-lg border bg-card p-6 shadow-xl">
        <h2 className="mb-1 text-xl font-bold">Pick your favorites</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Select your favorite movies and shows to personalize recommendations.
        </p>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
            autoFocus
          />
        </div>

        <ScrollArea className="max-h-64">
          {searching ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : results.length === 0 && query.trim() ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No results found.</p>
          ) : (
            <div className="space-y-1">
              {results.map((item) => {
                const isSelected = selected.has(item.id)
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleSelect(item)}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                      isSelected ? "bg-primary/10 ring-1 ring-primary" : "hover:bg-muted"
                    }`}
                  >
                    <div className="h-10 w-7 shrink-0 overflow-hidden rounded bg-muted">
                      {item.poster_path ? (
                        <img src={imageUrl(item.poster_path, "w92")!} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                          <Film className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <span className="flex-1 text-sm font-medium truncate">{item.title}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <div className="mt-4 text-xs text-muted-foreground">
          {selected.size} selected
        </div>

        <div className="mt-4 flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Skip
          </Button>
          <Button onClick={handleSave} disabled={selected.size === 0 || saving} className="flex-1">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save & Get Recommendations"}
          </Button>
        </div>
      </div>
    </div>
  )
}
