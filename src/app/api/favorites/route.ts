import { NextRequest, NextResponse } from "next/server"
import { getFavorites, setFavorites } from "@/lib/favorites"

export async function GET(req: NextRequest) {
  const browserId = req.headers.get("x-browser-id")
  if (!browserId) {
    return NextResponse.json({ error: "Missing X-Browser-Id header" }, { status: 400 })
  }
  return NextResponse.json(getFavorites(browserId))
}

export async function POST(req: NextRequest) {
  const browserId = req.headers.get("x-browser-id")
  if (!browserId) {
    return NextResponse.json({ error: "Missing X-Browser-Id header" }, { status: 400 })
  }

  let body: { items?: { tmdbId: number; title: string; posterPath: string | null }[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  if (!body.items || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "Missing items array" }, { status: 400 })
  }

  setFavorites(browserId, body.items)
  return NextResponse.json({ ok: true })
}
