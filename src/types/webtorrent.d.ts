declare module "webtorrent" {
  interface TorrentFile {
    name: string
    length: number
    path: string
    renderTo: (elem: HTMLVideoElement | null, opts?: any) => void
    createReadStream: (opts?: { start?: number; end?: number }) => NodeJS.ReadableStream
  }

  interface Torrent {
    infoHash: string
    magnetURI: string
    files: TorrentFile[]
    progress: number
    downloaded: number
    downloadSpeed: number
    uploadSpeed: number
    numPeers: number
    timeRemaining: number
    on: (event: string, callback: (...args: any[]) => void) => this
    destroy: (callback?: () => void) => void
  }

  interface WebTorrentInstance {
    add: (
      torrentId: string,
      callback: (torrent: Torrent) => void
    ) => Torrent
    get: (infoHash: string) => Torrent | undefined
    destroy: (callback?: () => void) => void
    on: (event: string, callback: (...args: any[]) => void) => this
  }

  interface WebTorrentConstructor {
    new (options?: { maxConns?: number; dht?: { bootstrap?: string[] } | boolean }): WebTorrentInstance
  }

  const WebTorrent: WebTorrentConstructor
  export default WebTorrent
}
