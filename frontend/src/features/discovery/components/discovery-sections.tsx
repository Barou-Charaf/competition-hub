import { useRef } from "react"
import { useInView } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { CalendarDays, ExternalLink, Globe2, Newspaper } from "lucide-react"
import { AnimatedContent } from "@/components/animations/animated-content"
import { Skeleton } from "@/components/ui/skeleton"
import { SportImage } from "@/features/sports/components/sport-image"
import { getInternationalSports, getSportsNews } from "@/features/discovery/api/discovery-api"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { DiscoveryFeed, DiscoveryItem } from "@/features/discovery/types/discovery"
import "@/features/sports/sports-content.css"

function FeedCard({ item }: { item: DiscoveryItem }) {
  const { tr, formatDate } = useI18n()
  const date = item.date ? new Date(item.date.length === 10 ? `${item.date}T00:00:00` : item.date) : null
  return <article className="discovery-card">
    <div className="discovery-photo"><SportImage sport={item.sport} src={item.image?.url} alt={item.title} /></div>
    <div className="discovery-card-body"><p className="discovery-source">{item.kind === "ARTICLE" ? item.source || tr("Sports news") : tr(item.sport)}<span>{tr(item.kind === "EVENT" ? "Upcoming event" : item.kind === "LEAGUE" ? "International competition" : "Sports news")}</span></p><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}<ExternalLink aria-hidden="true" className="size-3.5" /></a></h3>{item.description && <p className="discovery-description">{item.description}</p>}{date && !Number.isNaN(date.getTime()) && <p className="discovery-date"><CalendarDays aria-hidden="true" className="size-3.5" />{formatDate(date, item.date?.length === 10 ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" })}</p>}{item.venue && <p className="discovery-venue">{item.venue}</p>}{item.image && <p className="discovery-image-credit"><a href={item.image.sourceUrl} target="_blank" rel="noopener noreferrer">{item.image.creator}</a> · <a href={item.image.licenseUrl} target="_blank" rel="noopener noreferrer">{item.image.license}</a>{item.image.changes && <> · {item.image.changes}</>}</p>}</div>
  </article>
}

function FeedItems({ feed, loading, news = false }: { feed?: DiscoveryFeed; loading: boolean; news?: boolean }) {
  const { tr } = useI18n()
  if (loading) return <div className="discovery-grid" role="status" aria-label={tr("Loading sports content")}>{[1, 2, 3].map((id) => <Skeleton key={id} className="h-80 rounded-xl" />)}</div>
  if (!feed?.items.length) return null
  const sorted = [...feed.items].sort((a, b) => a.kind === b.kind ? (a.date ?? "").localeCompare(b.date ?? "") : a.kind === "EVENT" ? -1 : 1)
  const items = news ? feed.items : sorted
  return <div className="discovery-grid">{items.map((item, index) => <AnimatedContent delay={index * 0.04} key={`${item.kind}:${item.id}`}><FeedCard item={item} /></AnimatedContent>)}</div>
}

function FeedUpdated({ feed }: { feed?: DiscoveryFeed }) {
  const { tr, formatDate } = useI18n()
  return feed?.updatedAt ? <p className="discovery-credit">{tr("Updated")} · {formatDate(feed.updatedAt, { dateStyle: "medium", timeStyle: "short" })}</p> : null
}

export function DiscoverySections() {
  const { tr, locale } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { once: true, margin: "300px" })
  const options = { enabled: visible, staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: false }
  const sports = useQuery({ ...options, queryKey: ["discovery", "sports"], queryFn: ({ signal }) => getInternationalSports(signal) })
  const news = useQuery({ ...options, queryKey: ["discovery", "news", locale], queryFn: ({ signal }) => getSportsNews(locale, signal) })
  const showSports = sports.isPending || !!sports.data?.items.length
  const showNews = news.isPending || !!news.data?.items.length
  return <div ref={ref} className={showSports || showNews ? "discovery-sections" : "min-h-px"}>
    {showSports && <section className="sports-container sports-section" aria-labelledby="international-title"><div className="sports-section-heading"><div><p className="sports-eyebrow text-primary"><Globe2 aria-hidden="true" className="size-4" />{tr("Beyond our community")}</p><h2 id="international-title">{tr("The world is playing.")}</h2></div><p className="sports-section-description">{tr("Follow international competitions and discover the next big fixtures.")}</p></div><FeedItems feed={sports.data} loading={sports.isPending} /><FeedUpdated feed={sports.data} /></section>}
    {showNews && <section className="sports-container sports-section sports-news-section" aria-labelledby="sports-news-title"><div className="sports-section-heading"><div><p className="sports-eyebrow text-primary"><Newspaper aria-hidden="true" className="size-4" />{tr("Around the sporting world")}</p><h2 id="sports-news-title">{tr("Stories that move the game.")}</h2></div><p className="sports-section-description">{tr("The latest stories, results, and moments from the world of sport.")}</p></div><FeedItems feed={news.data} loading={news.isPending} news /><FeedUpdated feed={news.data} /></section>}
  </div>
}
