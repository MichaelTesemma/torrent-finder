"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { groupByQuality, formatSize } from "@/lib/torrent/grouping"
import { MagnetIcon, Download, Users, Clock, ExternalLink, Play } from "lucide-react"
import type { TorrentResult, TorrentByQuality } from "@/lib/types"

interface TorrentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  torrents: TorrentResult[]
  loading: boolean
}

export function TorrentModal({ open, onOpenChange, title, torrents, loading }: TorrentModalProps) {
  const groups = groupByQuality(torrents)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyMagnet = (magnet: string, id: string) => {
    navigator.clipboard.writeText(magnet)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Torrents for {title}</DialogTitle>
          <DialogDescription>
            {loading
              ? "Searching for torrents..."
              : torrents.length === 0
                ? "No torrents found"
                : `Found ${torrents.length} results`}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <Download className="h-12 w-12" />
              <p>No torrents available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {groups.map((group) => (
                <QualityGroup key={group.quality} group={group} onCopy={copyMagnet} copiedId={copiedId} mediaTitle={title} />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function QualityGroup({
  group,
  onCopy,
  copiedId,
  mediaTitle,
}: {
  group: TorrentByQuality
  onCopy: (magnet: string, id: string) => void
  copiedId: string | null
  mediaTitle: string
}) {
  const [expanded, setExpanded] = useState(false)
  const displayed = expanded ? group.torrents : [group.best]

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm font-semibold">
            {group.quality}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {group.torrents.length} release{group.torrents.length > 1 ? "s" : ""}
          </span>
        </div>
        {group.torrents.length > 1 && (
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show less" : `All ${group.torrents.length}`}
          </Button>
        )}
      </div>
      <div className="divide-y">
        {displayed.map((torrent, i) => (
          <TorrentRow key={`${torrent.magnet}-${i}`} torrent={torrent} onCopy={onCopy} copiedId={copiedId} mediaTitle={mediaTitle} />
        ))}
      </div>
    </div>
  )
}

function TorrentRow({
  torrent,
  onCopy,
  copiedId,
  mediaTitle,
}: {
  torrent: TorrentResult
  onCopy: (magnet: string, id: string) => void
  copiedId: string | null
  mediaTitle: string
}) {
  const router = useRouter()
  const id = torrent.magnet.slice(0, 20)

  const handlePlay = () => {
    const params = new URLSearchParams({
      magnet: torrent.magnet,
      title: mediaTitle,
    })
    router.push(`/watch?${params.toString()}`)
  }

  return (
    <div className="flex items-start gap-3 px-4 py-3 sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1 overflow-hidden">
        <p className="truncate text-sm font-medium">{torrent.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1 shrink-0">
            <Users className="h-3 w-3" />
            {torrent.seeders} S / {torrent.leechers} L
          </span>
          <span className="shrink-0">{formatSize(torrent.size)}</span>
          <span className="shrink-0">{torrent.tracker}</span>
          {torrent.publishDate && (
            <span className="flex items-center gap-1 shrink-0">
              <Clock className="h-3 w-3" />
              {new Date(torrent.publishDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          size="sm"
          variant="default"
          onClick={handlePlay}
          title="Stream in browser"
        >
          <Play className="h-4 w-4 sm:mr-1" />
          <span className="hidden sm:inline">Play</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.open(torrent.magnet, "_blank")}
          title="Open magnet link in external app"
        >
          <ExternalLink className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onCopy(torrent.magnet, id)}
          title="Copy magnet link"
        >
          {copiedId === id ? (
            "Copied!"
          ) : (
            <MagnetIcon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}
