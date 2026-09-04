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

const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

export function PublicCompetitionsPage() {
  const competitions = useQuery({ queryKey: ["public", "competitions"], queryFn: () => listPublicCompetitions(), retry: false })
  return <main className="relative min-h-screen overflow-hidden px-5 pb-20 pt-28 sm:px-8"><GridBackground /><div className="relative mx-auto max-w-7xl"><AnimatedContent><p className="text-sm font-semibold text-primary">Public competitions</p><h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Find your next challenge.</h1><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Explore published sports competitions and hackathons. When registration is open, you can apply without creating an account.</p></AnimatedContent>
    {competitions.isPending && <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((item) => <Skeleton className="h-72" key={item} />)}</div>}
    {competitions.isError && <Alert className="mt-10 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Competitions unavailable</AlertTitle><AlertDescription>The public competition catalog could not be loaded.</AlertDescription></Alert>}
    {competitions.data?.content.length === 0 && <div className="mt-10 rounded-xl border border-dashed p-12 text-center"><Trophy className="mx-auto size-8 text-muted-foreground" /><p className="mt-4 font-medium">No public competitions yet</p><p className="mt-2 text-sm text-muted-foreground">Published competitions will appear here.</p></div>}
    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{competitions.data?.content.map((competition, index) => <AnimatedContent delay={index * 0.06} key={competition.id}><SpotlightCard className="flex h-full flex-col rounded-xl border bg-card/70 p-6"><div className="flex items-center justify-between gap-3"><Badge>{competition.type === "SPORT" ? "Sport" : "Hackathon"}</Badge><span className="text-xs text-muted-foreground">{humanize(competition.status)}</span></div><h2 className="mt-5 text-xl font-semibold">{competition.name}</h2><p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{competition.description}</p><div className="mt-6 space-y-2 border-t pt-4 text-sm"><p className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{date.format(new Date(`${competition.startDate}T00:00:00`))} – {date.format(new Date(`${competition.endDate}T00:00:00`))}</p><p className="flex items-center gap-2"><Users className="size-4 text-primary" />{competition.maxParticipants ? `${competition.maxParticipants} entries maximum` : "No entry limit"}</p></div><Button asChild className="mt-5" variant="outline"><Link to={`/competitions/${competition.slug}`}>View competition <ArrowRight className="size-4" /></Link></Button></SpotlightCard></AnimatedContent>)}</div>
  </div></main>
}
