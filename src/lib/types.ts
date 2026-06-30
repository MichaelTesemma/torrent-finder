export interface TmdbMovie {
  id: number
  title: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  release_date: string
  vote_average: number
  genre_ids: number[]
  media_type: "movie"
}

export interface TmdbTvShow {
  id: number
  name: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  first_air_date: string
  vote_average: number
  genre_ids: number[]
  media_type: "tv"
}

export type TmdbResult = TmdbMovie | TmdbTvShow

export interface TmdbGenre {
  id: number
  name: string
}

export interface TmdbSeason {
  id: number
  season_number: number
  name: string
  episode_count: number
  poster_path: string | null
  air_date: string | null
}

export interface TmdbEpisode {
  id: number
  episode_number: number
  name: string
  overview: string
  still_path: string | null
  air_date: string | null
  vote_average: number
  season_number: number
}

export interface TorrentResult {
  title: string
  magnet: string
  seeders: number
  leechers: number
  size: number
  quality: string
  tracker: string
  publishDate: string
}

export interface TorrentByQuality {
  quality: string
  torrents: TorrentResult[]
  best: TorrentResult
}

export interface MovieDetails extends TmdbMovie {
  genres: TmdbGenre[]
  runtime: number
  tagline: string | null
  credits: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[]
  }
  external_ids: {
    imdb_id: string | null
  }
}

export interface TvShowDetails extends TmdbTvShow {
  genres: TmdbGenre[]
  seasons: TmdbSeason[]
  number_of_seasons: number
  number_of_episodes: number
  status: string
  credits: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[]
  }
  external_ids: {
    imdb_id: string | null
  }
}
