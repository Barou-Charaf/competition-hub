export interface ImageCredit {
  url: string
  creator: string
  sourceUrl: string
  license: string
  licenseUrl: string
  changes: string | null
}
export interface DiscoveryItem {
  id: string
  kind: "LEAGUE" | "EVENT" | "ARTICLE"
  title: string
  description: string
  sport: string
  league: string
  date: string | null
  venue: string | null
  url: string
  source: string
  image: ImageCredit | null
}
export interface DiscoveryFeed {
  provider: string
  status: "READY" | "STALE" | "EMPTY" | "UNAVAILABLE" | "DISABLED" | "PENDING"
  updatedAt: string | null
  items: DiscoveryItem[]
}
