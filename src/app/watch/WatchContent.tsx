"use client"

import { useSearchParams } from "next/navigation"
import { StreamPlayer } from "@/components/StreamPlayer"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export function WatchContent() {
  const searchParams = useSearchParams()
  const magnet = searchParams.get("magnet")
  const title = searchParams.get("title") ?? "Unknown"

  if (!magnet) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 text-zinc-500">
        <p>No magnet link provided.</p>
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Go back
        </Link>
      </div>
    )
  }

  return <StreamPlayer magnet={magnet} title={title} />
}
