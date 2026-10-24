import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CalendarDays, CircleAlert, Trophy, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"
import { SpotlightCard } from "@/components/animations/spotlight-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listPublicCompetitions } from "@/features/public-competitions/api/public-competitions-api"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { CompetitionStatus } from "@/features/competitions/types/competition"

const statusTone: Record<CompetitionStatus, string> = {
  DRAFT: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200",
  REGISTRATION_OPEN: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  REGISTRATION_CLOSED: "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  SCHEDULING: "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300",
  SCHEDULE_PUBLISHED: "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  IN_PROGRESS: "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300",
  FINISHED: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200",
  CANCELLED: "border-red-300 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
}

const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

export function PublicCompetitionsPage() {
  const { formatDate, t, tr } = useI18n()
  const competitions = useQuery({ queryKey: ["public", "competitions"], queryFn: () => listPublicCompetitions(), retry: false })
  return <main className="relative min-h-screen overflow-hidden px-5 pb-20 pt-28 sm:px-8"><GridBackground /><div className="relative mx-auto max-w-7xl"><AnimatedContent><p className="text-sm font-semibold text-primary">{t("public.eyebrow")}</p><h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{t("public.title")}</h1><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">{t("public.description")}</p></AnimatedContent>
    <section className="mt-20 sm:mt-24" aria-label={t("public.eyebrow")}>
      {competitions.isPending && <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((item) => <Skeleton className="h-72" key={item} />)}</div>}
      {competitions.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>{t("public.unavailableTitle")}</AlertTitle><AlertDescription>{t("public.unavailableDescription")}</AlertDescription></Alert>}
      {competitions.data?.content.length === 0 && <div className="rounded-xl border border-dashed p-12 text-center"><Trophy className="mx-auto size-8 text-muted-foreground" /><p className="mt-4 font-medium">{t("public.emptyTitle")}</p><p className="mt-2 text-sm text-muted-foreground">{t("public.emptyDescription")}</p></div>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{competitions.data?.content.map((competition, index) => <AnimatedContent delay={index * 0.06} key={competition.id}><SpotlightCard className="group flex h-full flex-col rounded-2xl border bg-card/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/[0.08]"><div className="h-1.5 rounded-t-2xl bg-gradient-to-r from-primary via-blue-400 to-cyan-400" /><div className="flex flex-1 flex-col p-6"><div className="flex items-start justify-between gap-4"><div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10"><Trophy className="size-5" /></div><div className="flex flex-wrap justify-end gap-2"><Badge className="bg-background">{t("public.sport")}</Badge><Badge className={statusTone[competition.status]}>{tr(humanize(competition.status))}</Badge></div></div><h2 className="mt-5 text-xl font-semibold tracking-tight transition-colors group-hover:text-primary">{competition.name}</h2><p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">{competition.description}</p><div className="mt-5 grid gap-3 rounded-xl border bg-muted/30 p-4 text-sm"><p className="flex items-start gap-3"><span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-sm"><CalendarDays className="size-4" /></span><span className="leading-7">{formatDate(`${competition.startDate}T00:00:00`)} <span className="text-muted-foreground">–</span> {formatDate(`${competition.endDate}T00:00:00`)}</span></p><p className="flex items-center gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-sm"><Users className="size-4" /></span><span>{competition.maxParticipants ? t("public.maxEntries", { count: competition.maxParticipants }) : t("public.noLimit")}</span></p></div><Button asChild className="mt-5 w-full justify-between rounded-xl" variant="outline"><Link to={`/competitions/${competition.slug}`}>{t("public.view")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" /></Link></Button></div></SpotlightCard></AnimatedContent>)}</div>
    </section>
  </div></main>
}
