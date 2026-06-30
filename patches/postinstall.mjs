#!/usr/bin/env node
/**
 * Postinstall patches for WebTorrent.
 * Fixes race conditions when null pieces are accessed during verification.
 * These patches persist across npm install and are never committed.
 */

import { readFileSync, writeFileSync, existsSync } from "fs"

const TORRENT_PATH = new URL("../node_modules/webtorrent/lib/torrent.js", import.meta.url).pathname

if (!existsSync(TORRENT_PATH)) {
  console.log("torrent.js not found, skipping patch")
  process.exit(0)
}

const original = readFileSync(TORRENT_PATH, "utf-8")
let patched = original

// Patch 1: _request — guard against null piece
const requestMatch = patched.match(
  /const piece = self\.pieces\[index\]\s*\n\s*let reservation = isWebSeed \? piece\.reserveRemaining\(\) : piece\.reserve\(\)/
)
if (requestMatch && !patched.includes("// patch: null guard")) {
  patched = patched.replace(
    /const piece = self\.pieces\[index\]\s*\n(\s*)let reservation = isWebSeed \? piece\.reserveRemaining\(\) : piece\.reserve\(\)/,
    "const piece = self.pieces[index]\n$1if (!piece) return false\n$1let reservation = isWebSeed ? piece.reserveRemaining() : piece.reserve()"
  )
  console.log("Patched _request null guard")
}

// Patch 2: speedRanker — guard against null piece
const rankerMatch = patched.match(
  /if \(!tries \|\| self\.bitfield\.get\(index\)\) return true\s*\n\s*let missing = self\.pieces\[index\]\.missing/
)
if (rankerMatch && !patched.includes("// patch: null guard")) {
  patched = patched.replace(
    /if \(!tries \|\| self\.bitfield\.get\(index\)\) return true\s*\n(\s*)let missing = self\.pieces\[index\]\.missing/,
    "if (!tries || self.bitfield.get(index) || !self.pieces[index]) return true\n$1let missing = self.pieces[index].missing"
  )
  console.log("Patched speedRanker null guard")
}

writeFileSync(TORRENT_PATH, patched, "utf-8")
console.log("WebTorrent patches applied")
