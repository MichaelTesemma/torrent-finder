import { NextRequest, NextResponse } from "next/server"
import { searchTpb } from "@/lib/torrent/sources/tpb"

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")
  const type = req.nextUrl.searchParams.get("type") as "movie" | "tv" | null

  if (!query || !type) {
    return NextResponse.json({ error: "Missing q or type" }, { status: 400 })
  }

  const results = await searchTpb(query, type)
  return NextResponse.json(results)
}
