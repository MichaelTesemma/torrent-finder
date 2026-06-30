import { NextRequest, NextResponse } from "next/server"
import { addWatchEvent } from "@/lib/watch-history"

export async function POST(req: NextRequest) {
  const browserId = req.headers.get("x-browser-id")
  if (!browserId) {
    return NextResponse.json({ error: "Missing X-Browser-Id header" }, { status: 400 })
  }

  let body: { tmdbId?: number; type?: string; title?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  if (!body.tmdbId || !body.type || !body.title) {
    return NextResponse.json({ error: "Missing tmdbId, type, or title" }, { status: 400 })
  }

  addWatchEvent(browserId, {
    tmdbId: body.tmdbId,
    type: body.type as "movie" | "tv",
    title: body.title,
  })

  return NextResponse.json({ ok: true })
}
