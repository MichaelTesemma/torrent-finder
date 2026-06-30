import { NextRequest } from "next/server"
import { spawn, ChildProcess } from "child_process"
import path from "path"

const WORKER_PATH = path.join(process.cwd(), "src", "lib", "stream-worker.mjs")
const MAX_ATTEMPTS = 3
const ATTEMPT_TIMEOUT = 25000

interface Meta {
  contentType: string
  fileSize: number
  fileName: string
}

export async function GET(req: NextRequest) {
  const magnet = req.nextUrl.searchParams.get("magnet")
  if (!magnet) {
    return new Response(JSON.stringify({ error: "Missing magnet" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const infoHash = extractInfoHash(magnet)
  if (!infoHash) {
    return new Response(JSON.stringify({ error: "Invalid magnet: no infoHash found" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  let meta: Meta | null = null
  let latestWorker: ChildProcess | null = null

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (req.signal.aborted) break

    const worker = spawn("node", [WORKER_PATH, magnet, infoHash], {
      stdio: ["ignore", "pipe", "pipe"],
    })
    latestWorker = worker

    req.signal.addEventListener("abort", () => { worker.kill() }, { once: true })

    meta = await waitForMeta(worker)
    if (meta) break
  }

  if (!meta) {
    return new Response(
      JSON.stringify({
        error: "timeout",
        message:
          "Could not fetch torrent metadata. The torrent may have no active seeders on public trackers.",
      }),
      { status: 504, headers: { "Content-Type": "application/json" } }
    )
  }

  // Stream the video
  const contentType = meta.contentType || "video/mp4"
  const fileSize = meta.fileSize || 0
  const rangeHeader = req.headers.get("range")

  if (rangeHeader) {
    const parts = rangeHeader.replace(/bytes=/, "").split("-")
    const s = parseInt(parts[0], 10)
    const e = parts[1] ? parseInt(parts[1], 10) : fileSize - 1
    return new Response(latestWorker!.stdout as any, {
      status: s > 0 ? 206 : 200,
      headers: {
        "Content-Range": `bytes ${s}-${e}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(e - s + 1),
        "Content-Type": contentType,
      },
    })
  }

  return new Response(latestWorker!.stdout as any, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(fileSize),
      "Accept-Ranges": "bytes",
    },
  })
}

function waitForMeta(worker: ChildProcess): Promise<Meta | null> {
  return new Promise((resolve) => {
    let buf = ""
    const timer = setTimeout(() => {
      worker.kill()
      resolve(null)
    }, ATTEMPT_TIMEOUT)

    const handler = (data: Buffer) => {
      buf += data.toString()
      const lines = buf.split("\n")
      buf = lines.pop() || ""
      for (const line of lines) {
        if (!line.trim()) continue
        try {
          const msg = JSON.parse(line)
          if (msg.type === "meta") {
            clearTimeout(timer)
            resolve(msg)
            return
          }
          if (msg.type === "error") {
            clearTimeout(timer)
            worker.kill()
            resolve(null)
            return
          }
        } catch {}
      }
    }

    worker.stderr!.on("data", handler)
    worker.on("exit", () => { clearTimeout(timer); resolve(null) })
    worker.on("error", () => { clearTimeout(timer); resolve(null) })
  })
}

function extractInfoHash(magnet: string): string {
  const match = magnet.match(/btih:([a-fA-F0-9]+)/)
  return match ? match[1].toLowerCase() : ""
}
