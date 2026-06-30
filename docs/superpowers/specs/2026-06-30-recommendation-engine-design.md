# Recommendation Engine

**Date:** 2026-06-30

## Overview

A browser-based recommendation system for the movie/TV streaming app. No user accounts or logins — identity is tracked via a UUID stored in `localStorage`. Cold start is solved with an onboarding flow that asks users to pick 3-5 favorite movies.

## Architecture

```
Browser (localStorage: browserId)
    │
    ├── POST /api/track-watch      ──→  data/watch-history.json
    ├── GET  /api/recommendations   ──→  TMDB API → merged results
    └── GET  /api/popular (curated) ──→  TMDB API
```

- **No database** — watch history and favorites stored as JSON files on disk
- **No auth** — browser ID replaces user sessions
- **TMDB API** is the sole data source for recommendations and curated sections

## Browser ID

- **Client:** `src/lib/browser-id.ts`
  - On first page load, check `localStorage` for `browserId`
  - If missing, generate a v4 UUID and store it
  - Attach as `X-Browser-Id` header on all recommendation/tracking requests
- **Server:** reads `X-Browser-Id` from request headers

## Onboarding Flow

- **Trigger:** User visits homepage with no watch history AND no saved favorites
- **UI:** "Get started — pick your favorite movies" hero CTA
- **Flow:**
  1. User clicks CTA → modal/overlay with a searchable movie picker
  2. User searches and selects 3-5 movies
  3. Selections saved to `data/favorites/${browserId}.json`
  4. Homepage immediately shows recommendations based on selections
- **Re-entry:** "Edit favorites" option in a settings dropdown

## Watch Tracking

- **Endpoint:** `POST /api/track-watch`
- **Body:** `{ tmdbId, type: "movie"|"tv", title }`
- **Server:** appends event to `data/history/${browserId}.json`
- **Client caller:** `StreamPlayer.tsx` — fires when playback starts
- **Schema:**
  ```json
  [
    { "tmdbId": 27205, "type": "movie", "title": "Inception", "timestamp": "2026-06-30T12:00:00Z" }
  ]
  ```

## Recommendation Algorithm

### Primary: TMDB Recommendations API
- `GET /movie/{id}/recommendations` — always available, no user data needed
- Used for "Similar Movies" rows on movie/TV detail pages

### Personalized: Favorites + Watch History
1. Collect source IDs: favorites (up to 5) + last 3 watched movies
2. Fetch TMDB recommendations for each source ID
3. Merge all results into a flat list
4. Deduplicate by TMDB ID
5. Exclude already-watched / already-favorited movies
6. Sort by TMDB vote_average descending
7. Return top 20

### Curated (no personalization needed)
- "Trending today" — `GET /trending/movie/day` (already exists)
- "Top Rated" — `GET /movie/top_rated`
- "Now Playing" — `GET /movie/now_playing`

## API Endpoints

### `POST /api/track-watch`
Records a watch event.
```
Request:  { tmdbId: 27205, type: "movie", title: "Inception" }
Headers:  X-Browser-Id: <uuid>
Response: 200 { ok: true }
```

### `GET /api/recommendations`
Returns personalized recommendations.
```
Query:    ?type=movie (optional filter)
Headers:  X-Browser-Id: <uuid>
Response: 200 TmdbResult[]
```

### `GET /api/curated`
Returns curated sections (used by homepage).
```
Query:    —
Response: 200 { trending: TmdbResult[], topRated: TmdbResult[], nowPlaying: TmdbResult[] }
```

## Components

### `RecommendationsRow.tsx`
- Props: `title: string, items: TmdbResult[]`
- Horizontal scroll row with poster cards
- Used for all recommendation sections (curated + personalized)

### `FavoritesPicker.tsx`
- Modal/overlay for onboarding
- Searchable movie picker with check/mark for selected
- Submit button to save favorites

### `BecauseYouWatched.tsx`
- Wrapper that calls `GET /api/recommendations` client-side
- Renders nothing if no recommendations returned
- Uses `RecommendationsRow` internally

## Page Changes

### Homepage (`/` → server component)
- Add "Top Rated" section (from `getTopRated()`)
- Add "Now Playing" section (from `getNowPlaying()`)
- Add `<BecauseYouWatched />` (client component, below curated sections)
- Show onboarding CTA if no favorites/watch history

### Movie Detail Page (`/movie/[id]`)
- Add "Similar Movies" row below cast section
- Uses TMDB recommendations API directly (server-side)

### TV Detail Page (`/tv/[id]`)
- Same as movie page but for TV shows

## Files to Create

| File | Purpose |
|------|---------|
| `src/lib/browser-id.ts` | Browser ID generation + retrieval |
| `src/lib/watch-history.ts` | Read/write JSON files for history |
| `src/lib/favorites.ts` | Read/write JSON files for favorites |
| `src/app/api/track-watch/route.ts` | Watch tracking endpoint |
| `src/app/api/recommendations/route.ts` | Personalized recs endpoint |
| `src/app/api/curated/route.ts` | Curated sections endpoint |
| `src/components/RecommendationsRow.tsx` | Reusable horizontal scroll row |
| `src/components/FavoritesPicker.tsx` | Onboarding modal |
| `src/components/BecauseYouWatched.tsx` | Personalized section wrapper |

## Files to Modify

| File | Change |
|------|--------|
| `src/app/page.tsx` | Add curated sections + BecauseYouWatched + onboarding |
| `src/app/movie/[id]/page.tsx` | Add similar movies row |
| `src/app/tv/[id]/page.tsx` | Add similar TV row |
| `src/components/StreamPlayer.tsx` | Fire track-watch on play |
| `src/lib/tmdb.ts` | Add `getTopRated`, `getNowPlaying`, `getRecommendations` |
