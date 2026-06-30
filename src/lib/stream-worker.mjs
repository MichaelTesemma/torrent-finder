#!/usr/bin/env node
/**
 * Standalone WebTorrent streamer — spawned as child process.
 * Usage: node stream-worker.mjs <magnet> <infoHash> [tmpDir]
 * Communicates via stderr (JSON) and stdout (video data).
 */

import WebTorrent from "webtorrent"

const magnet = process.argv[2]
const infoHash = process.argv[3]

if (!magnet || !infoHash) {
  process.stderr.write(JSON.stringify({ type: "error", error: "Missing magnet or infoHash" }) + "\n")
  process.exit(1)
}

// Public bootstrap nodes (default DHT bootstrap is unreachable on some networks)
const DHT_BOOTSTRAP_NODES = [
  "67.215.246.10:6881",
  "router.bittorrent.com:6881",
  "dht.transmissionbt.com:6881",
]

const FALLBACK_TRACKERS = [
  "wss://tracker.btorrent.xyz",
  "wss://tracker.openwebtorrent.com",
  "wss://tracker.fastcast.nz",
  "http://tracker.bittor.pw:1337/announce",
  "http://tracker.opentrackr.org:1337/announce",
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://tracker.openbittorrent.com:6969/announce",
]

let magnetWithTrackers = magnet
for (const tr of FALLBACK_TRACKERS) {
  if (!magnetWithTrackers.includes(encodeURIComponent(tr))) {
    magnetWithTrackers += `&tr=${encodeURIComponent(tr)}`
  }
}

const client = new WebTorrent({
  dht: { bootstrap: DHT_BOOTSTRAP_NODES },
})
const torrent = client.add(magnetWithTrackers)

// Metadata timeout (35s)
const metaTimeout = setTimeout(() => {
  process.stderr.write(JSON.stringify({
    type: "error", error: "timeout", message: "Could not fetch torrent metadata within timeout."
  }) + "\n")
  client.destroy()
  process.exit(0)
}, 35000)

torrent.on("metadata", () => {
  clearTimeout(metaTimeout)
  const files = Array.isArray(torrent.files) ? torrent.files : []
  if (files.length === 0) {
    process.stderr.write(JSON.stringify({ type: "error", error: "no_files", message: "No files." }) + "\n")
    process.exit(0)
  }

  const videoFile = files.find((f) =>
    [".mp4", ".webm", ".mov", ".mkv", ".avi", ".m4v"].some((ext) =>
      (f.name || "").toLowerCase().endsWith(ext)
    )
  )
  if (!videoFile) {
    process.stderr.write(JSON.stringify({ type: "error", error: "no_video", message: "No video file." }) + "\n")
    process.exit(0)
  }

  // Send metadata
  const ext = (videoFile.name || "").toLowerCase().split(".").pop()
  const contentType = ({
    mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime",
    mkv: "video/x-matroska", avi: "video/x-msvideo", m4v: "video/mp4",
  })[ext ?? ""] ?? "video/mp4"

  process.stderr.write(JSON.stringify({
    type: "meta", contentType, fileSize: videoFile.length, fileName: videoFile.name
  }) + "\n")

  // Stream immediately — WebTorrent will push data as pieces arrive
  const downloadTimeout = setTimeout(() => {
    process.stderr.write(JSON.stringify({
      type: "error", error: "timeout", message: "No seeders responded within 35 seconds."
    }) + "\n")
    client.destroy()
    process.exit(0)
  }, 35000)

  torrent.on("download", () => { clearTimeout(downloadTimeout) })

  try {
    const stream = videoFile.createReadStream()
    stream.pipe(process.stdout)
    stream.on("end", () => { client.destroy(); process.exit(0) })
    stream.on("error", (err) => {
      process.stderr.write(JSON.stringify({
        type: "error", error: "stream_failed", message: err.message
      }) + "\n")
      process.exit(0)
    })
  } catch (err) {
    process.stderr.write(JSON.stringify({
      type: "error", error: "stream_failed", message: `createReadStream: ${err.message}`
    }) + "\n")
    process.exit(0)
  }
})

torrent.on("error", (err) => {
  clearTimeout(metaTimeout)
  process.stderr.write(JSON.stringify({
    type: "error", error: "torrent_error", message: err.message
  }) + "\n")
  process.exit(0)
})
