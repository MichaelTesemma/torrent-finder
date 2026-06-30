"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, WifiOff, ExternalLink, Copy } from "lucide-react"

interface StreamPlayerProps {
  magnet: string
  title: string
}

export function StreamPlayer({ magnet, title }: StreamPlayerProps) {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<"loading" | "streaming" | "fallback">("loading")
  const [errorMsg, setErrorMsg] = useState("")
  const [copied, setCopied] = useState(false)

  const streamUrl = `/api/stream?magnet=${encodeURIComponent(magnet)}`

  const openMagnet = () => window.open(magnet, "_blank")
  const copyMagnet = () => {
    navigator.clipboard.writeText(magnet)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center gap-4 border-b border-zinc-800 px-4 py-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="text-zinc-400 hover:text-white shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0 flex-1 overflow-hidden">
          <h1 className="truncate text-sm font-medium text-white">{title}</h1>
        </div>
        {state === "loading" && <Loader2 className="h-4 w-4 animate-spin text-zinc-400 shrink-0" />}
      </header>

      <div className="relative flex flex-1 items-center justify-center">
        {state === "loading" && (
          <div className="flex flex-col items-center gap-4 px-6 text-center text-zinc-500">
            <Loader2 className="h-10 w-10 animate-spin" />
            <div>
              <p className="text-sm font-medium">Connecting to torrent swarm</p>
              <p className="mt-1 text-xs text-zinc-600">
                This can take up to 30 seconds. Well-seeded torrents start faster.
              </p>
            </div>
            <div className="mt-6 flex gap-2">
              <Button variant="outline" size="sm" onClick={copyMagnet}>
                <Copy className="h-3 w-3 mr-1" />
                {copied ? "Copied!" : "Copy Magnet"}
              </Button>
              <Button variant="outline" size="sm" onClick={openMagnet}>
                <ExternalLink className="h-3 w-3 mr-1" />
                Open in App
              </Button>
            </div>
          </div>
        )}

        {state === "fallback" && (
          <div className="flex flex-col items-center gap-4 px-6 text-center text-zinc-500">
            <WifiOff className="h-10 w-10" />
            <div>
              <p className="text-sm font-medium">In-browser streaming unavailable</p>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-600">
                {errorMsg ||
                  "This torrent could not be resolved. It may have no active seeders on public trackers."}
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" onClick={openMagnet}>
                <ExternalLink className="h-3 w-3 mr-1" />
                Open in Torrent App
              </Button>
              <Button variant="outline" size="sm" onClick={copyMagnet}>
                <Copy className="h-3 w-3 mr-1" />
                {copied ? "Copied!" : "Copy Magnet"}
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="mt-2 text-zinc-600"
            >
              Try another torrent
            </Button>
          </div>
        )}

        {/* Hidden video element — we try to load the stream and handle errors */}
        <video
          ref={videoRef}
          className={`h-full w-full ${state !== "streaming" ? "invisible absolute" : ""}`}
          src={streamUrl}
          controls
          autoPlay
          playsInline
          onCanPlay={() => setState("streaming")}
          onError={() => {
            if (state === "fallback") return
            setErrorMsg("The video stream failed to load. Use the magnet link instead.")
            setState("fallback")
          }}
        />
      </div>
    </div>
  )
}
