# Implementation Plan: Recommendation Engine

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, TMDB API
**Data:** JSON files on disk (no database)
**Identity:** Browser UUID in localStorage (no auth)

---

## Step 1: TMDB Helpers

Add new TMDB fetch functions. These are pure server-side helpers that existing pages and new API routes will import.

- [ ] **`src/lib/tmdb.ts`** — Add:
  - `getTopRated(type: "movie" | "tv" = "movie")` → `GET /{type}/top_rated`, returns `TmdbResult[]`
  - `getNowPlaying()` → `GET /movie/now_playing`, returns `TmdbResult[]`
  - `getRecommendations(id: number, type: "movie" | "tv")` → `GET /{type}/{id}/recommendations`, returns `TmdbResult[]`
  - `getSimilar(id: number, type: "movie" | "tv")` → `GET /{type}/{id}/similar`, returns `TmdbResult[]`
  - Each function adds `media_type` to results since TMDB list endpoints don't include it

## Step 2: Data Layer

Browser ID, watch history, and favorites — the foundation for personalization.

- [ ] **`src/lib/browser-id.ts`** (client-side)
  - `getBrowserId(): string` — reads from `localStorage`, generates UUID v4 if missing, stores and returns it
- [ ] **`src/lib/watch-history.ts`** (server-side)
  - `getWatchHistory(browserId: string): WatchEvent[]` — reads `data/history/${browserId}.json`, returns [] if missing
  - `addWatchEvent(browserId: string, event: { tmdbId: number, type: "movie"|"tv", title: string }): void` — appends to JSON file with timestamp, creates dir/file if not exist
  - `getWatchedIds(browserId: string): number[]` — returns distinct tmdbIds from history
- [ ] **`src/lib/favorites.ts`** (server-side)
  - `getFavorites(browserId: string): FavoriteItem[]` — reads `data/favorites/${browserId}.json`, returns [] if missing
  - `setFavorites(browserId: string, items: { tmdbId: number, title: string, posterPath: string | null }[]): void` — writes file

## Step 3: API Routes

Server-side endpoints that the browser calls.

- [ ] **`src/app/api/track-watch/route.ts`**
  - `POST` handler
  - Reads `X-Browser-Id` header, returns 400 if missing
  - Validates body (`tmdbId`, `type`, `title`)
  - Calls `addWatchEvent` and returns `{ ok: true }`
- [ ] **`src/app/api/recommendations/route.ts`**
  - `GET` handler
  - Reads `X-Browser-Id` header
  - Fetches favorites and watch history for this browser ID
  - For each source (favorites up to 5 + last 3 watched), calls TMDB recommendations API
  - Merges, deduplicates by ID, excludes watched/favorited, sorts by vote_average, returns top 20
  - Returns `TmdbResult[]`
- [ ] **`src/app/api/favorites/route.ts`**
  - `GET` — returns current favorites for browser ID
  - `POST` — saves favorites (`{ items: [...] }`)
  - Reads `X-Browser-Id` header

## Step 4: UI Components

Reusable client-side components.

- [ ] **`src/components/RecommendationsRow.tsx`**
  - Props: `title: string, items: TmdbResult[]`
  - Horizontal scrolling row with poster cards (uses `MovieCard` internally)
  - Empty state: renders nothing
- [ ] **`src/components/FavoritesPicker.tsx`**
  - Modal/overlay (uses shadcn `Dialog`)
  - Search input that queries TMDB search API client-side
  - Results list with selectable items (check icon)
  - Submit button — saves selected to `POST /api/favorites`
  - CTA text: "Pick 3-5 favorite movies to get started"
  - Limit: 5 selections max
- [ ] **`src/components/BecauseYouWatched.tsx`**
  - Client component
  - On mount, calls `GET /api/recommendations` (sends `X-Browser-Id` from `getBrowserId()`)
  - Renders `RecommendationsRow` if results exist, nothing otherwise
  - Re-fetches after favorites are saved

## Step 5: Page Updates

Wire everything into existing pages.

- [ ] **`src/app/page.tsx`**
  - Add "Top Rated" section below trending (call `getTopRated()` server-side)
  - Add "Now Playing" section below Top Rated
  - Add `<BecauseYouWatched />` after curated sections (client component wrapper)
  - Add onboarding CTA: if no favorites, show "Get started — pick your favorites" with button that opens `FavoritesPicker`
- [ ] **`src/app/movie/[id]/page.tsx`**
  - After cast section, add "Similar Movies" row (server-side, calls `getRecommendations(id, "movie")`, uses `RecommendationsRow`)
- [ ] **`src/app/tv/[id]/page.tsx`**
  - After seasons section, add "Similar Shows" row (server-side, calls `getRecommendations(id, "tv")`, uses `RecommendationsRow`)
- [ ] **`src/components/StreamPlayer.tsx`**
  - On play start, generate browser ID and call `POST /api/track-watch` with movie/TV details
  - Fire-and-forget (no blocking)

---

## Progress Summary

| Step | Files | Status |
|------|-------|--------|
| 1. TMDB helpers | 1 modified | ⬜ |
| 2. Data layer | 3 created | ⬜ |
| 3. API routes | 3 created | ⬜ |
| 4. UI components | 3 created | ⬜ |
| 5. Page updates | 4 modified | ⬜ |
| **Total** | **14 files** | |
