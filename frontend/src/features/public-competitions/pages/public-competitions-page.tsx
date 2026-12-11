import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, CircleAlert, Flag, Trophy, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { SportImage } from "@/features/sports/components/sport-image"
import { PhotoCredits } from "@/features/sports/components/photo-credits"
import { featuredCombatSports } from "@/features/sports/lib/sport-images"
import { sportPresets } from "@/features/sports/lib/sport-presets"
import { listPublicCompetitions } from "@/features/public-competitions/api/public-competitions-api"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { CompetitionStatus } from "@/features/competitions/types/competition"
import "@/pages/foundation-page.css"
import "@/features/sports/sports-content.css"

const statusTone: Record<CompetitionStatus, string> = {
  DRAFT: "border-slate-300 bg-slate-100 text-slate-700",
  REGISTRATION_OPEN: "border-emerald-300 bg-emerald-50 text-emerald-800",
  REGISTRATION_CLOSED: "border-amber-300 bg-amber-50 text-amber-800",
  SCHEDULING: "border-violet-300 bg-violet-50 text-violet-800",
  SCHEDULE_PUBLISHED: "border-blue-300 bg-blue-50 text-blue-800",
  IN_PROGRESS: "border-orange-300 bg-orange-50 text-orange-800",
  FINISHED: "border-slate-300 bg-slate-100 text-slate-700",
  CANCELLED: "border-red-300 bg-red-50 text-red-800",
}
const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

export function PublicCompetitionsPage() {
  const { formatDate, formatNumber, t, tr } = useI18n()
  const [sport, setSport] = useState("")
  const [page, setPage] = useState(0)
  const competitions = useQuery({ queryKey: ["public", "competitions", sport, page], queryFn: () => listPublicCompetitions(page, 12, sport), retry: false })
  function selectSport(value: string) { setSport(value); setPage(0) }

  return <main className="sports-landing sports-catalog pt-16">
    <section className="catalog-hero">
      <div className="sports-container catalog-hero-inner">
        <div><p className="sports-eyebrow"><span className="sports-signal" />{tr("Hosted on Competition Hub")}</p><h1>{t("public.title")}</h1><p className="catalog-intro">{tr("From the pitch to the ring. Find your sport, join a tournament, and make your next move count.")}</p><a className="catalog-browse" href="#hosted-competitions">{tr("Browse competitions")}<ArrowRight aria-hidden="true" className="size-4 rotate-90" /></a></div>
        <div className="catalog-hero-photos" aria-hidden="true"><SportImage sport="TAEKWONDO" eager /><SportImage sport="BOXING" eager /><SportImage sport="KARATE" eager /></div>
      </div>
    </section>

    <section className="sports-container combat-section" aria-labelledby="combat-title">
      <div className="sports-section-heading"><div><p className="sports-eyebrow text-primary">{tr("Discipline. Strength. Respect.")}</p><h2 id="combat-title">{tr("Find your fighting spirit.")}</h2></div><p className="sports-section-description">{tr("Explore martial arts and strength sports. Choose a discipline to see competitions hosted by our community.")}</p></div>
      <div className="combat-sport-grid">{featuredCombatSports.map((code, index) => <AnimatedContent key={code} delay={index * 0.04}><button className="combat-sport-card" type="button" aria-pressed={sport === code} onClick={() => selectSport(sport === code ? "" : code)}><SportImage sport={code} /><span className="combat-sport-label">{tr(sportPresets[code].label)}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></span></button></AnimatedContent>)}</div>
    </section>

    <section className="sports-container hosted-section" id="hosted-competitions" aria-labelledby="hosted-title">
      <div className="hosted-heading"><div><p className="sports-eyebrow text-primary"><Flag aria-hidden="true" className="size-4" />{tr("Our community. Your competition.")}</p><h2 id="hosted-title">{t("public.eyebrow")}</h2><p className="sports-section-description">{t("public.description")}</p></div><label className="sport-filter"><span>{tr("Filter by sport")}</span><select value={sport} onChange={(event) => selectSport(event.target.value)}><option value="">{tr("All sports")}</option>{Object.entries(sportPresets).map(([code, preset]) => <option key={code} value={code}>{tr(preset.label)}</option>)}</select></label></div>
      <div className="catalog-feedback" aria-live="polite">{competitions.data && <p>{tr("{{count}} competitions", { count: formatNumber(competitions.data.totalElements) })}{sport && <> · {tr(sportPresets[sport as keyof typeof sportPresets]?.label ?? sport)}</>}</p>}</div>
      {competitions.isPending && <div className="hosted-grid" role="status" aria-label={tr("Loading competitions")}>{[1, 2, 3].map((item) => <Skeleton className="h-96 rounded-xl" key={item} />)}</div>}
      {competitions.isError && <Alert className="border-destructive/40"><CircleAlert aria-hidden="true" className="mb-2 size-4 text-destructive" /><AlertTitle>{t("public.unavailableTitle")}</AlertTitle><AlertDescription>{t("public.unavailableDescription")}</AlertDescription><Button className="mt-4" variant="outline" onClick={() => void competitions.refetch()}>{tr("Try again")}</Button></Alert>}
      {competitions.data?.content.length === 0 && <div className="catalog-empty"><Trophy aria-hidden="true" className="size-8" /><h3>{sport ? tr("No competitions for this sport yet") : t("public.emptyTitle")}</h3><p>{t("public.emptyDescription")}</p>{sport && <Button variant="outline" onClick={() => selectSport("")}>{tr("View all sports")}</Button>}</div>}
      <div className="hosted-grid">{competitions.data?.content.map((competition, index) => <AnimatedContent delay={index * 0.04} key={competition.id}><article className="hosted-card">
        <div className="hosted-card-photo"><SportImage sport={competition.sportCode} /><span className="hosted-sport">{competition.sportName ? tr(competition.sportName) : tr("Sport to be announced")}</span><Badge className={statusTone[competition.status]}>{tr(humanize(competition.status))}</Badge></div>
        <div className="hosted-card-body"><p className="hosted-label">{tr("Hosted on Competition Hub")}</p><h3>{competition.name}</h3><p className="hosted-description">{competition.description}</p><div className="hosted-meta"><p><CalendarDays aria-hidden="true" className="size-4" /><span>{formatDate(`${competition.startDate}T00:00:00`)} – {formatDate(`${competition.endDate}T00:00:00`)}</span></p><p><Users aria-hidden="true" className="size-4" /><span>{competition.maxParticipants ? t("public.maxEntries", { count: competition.maxParticipants }) : t("public.noLimit")}</span></p></div><Button asChild className="hosted-card-link" variant="outline"><Link to={`/competitions/${competition.slug}`}>{t("public.view")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></Button></div>
      </article></AnimatedContent>)}</div>
      {competitions.data && competitions.data.totalPages > 1 && <nav className="catalog-pagination" aria-label={tr("Competition pages")}><Button variant="outline" disabled={page === 0} onClick={() => setPage((previous) => previous - 1)}><ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />{tr("Previous")}</Button><span>{formatNumber(page + 1)} / {formatNumber(competitions.data.totalPages)}</span><Button variant="outline" disabled={competitions.data.last} onClick={() => setPage((previous) => previous + 1)}>{tr("Next")}<ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Button></nav>}
      <PhotoCredits />
    </section>
  </main>
}
