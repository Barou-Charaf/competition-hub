import { T } from "@/features/i18n/translated-text"
import { ArrowRight, Building2, CalendarClock, Check, Flag, ShieldCheck, Sparkles, Trophy, Users, Zap } from "lucide-react"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"
import { ShinyText } from "@/components/animations/shiny-text"
import { SpotlightCard } from "@/components/animations/spotlight-card"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/features/i18n/i18n-provider"

const foundations = [
  { icon: Building2, title: "landing.multiOrg.title" as const, description: "landing.multiOrg.description" as const },
  { icon: Trophy, title: "landing.sports.title" as const, description: "landing.sports.description" as const },
  { icon: CalendarClock, title: "landing.scheduling.title" as const, description: "landing.scheduling.description" as const },
  { icon: ShieldCheck, title: "landing.verification.title" as const, description: "landing.verification.description" as const },
  { icon: Users, title: "landing.roles.title" as const, description: "landing.roles.description" as const },
]

const workflow = [
  { icon: ShieldCheck, label: "landing.verify" as const, detail: "landing.verifyDetail" as const },
  { icon: Building2, label: "landing.organize" as const, detail: "landing.organizeDetail" as const },
  { icon: Flag, label: "landing.compete" as const, detail: "landing.competeDetail" as const },
]

export function FoundationPage() {
  const { t } = useI18n()
  return (
    <main className="relative min-h-screen overflow-hidden pt-16">
      <GridBackground />
      <section className="relative mx-auto flex max-w-7xl flex-col items-center px-5 pb-20 pt-24 text-center sm:px-8 sm:pt-32">
        <AnimatedContent>
          <div className="inline-flex items-center gap-2 rounded-full border bg-card/65 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
            <ShinyText>{t("landing.badge")}</ShinyText>
          </div>
        </AnimatedContent>
        <AnimatedContent delay={0.08}>
          <h1 className="mt-7 max-w-4xl text-balance text-5xl font-semibold tracking-[-0.045em] sm:text-6xl lg:text-7xl">
            {t("landing.title.before")} <span className="text-primary">{t("landing.title.accent")}</span>
          </h1>
        </AnimatedContent>
        <AnimatedContent delay={0.16}>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            {t("landing.description")}
          </p>
        </AnimatedContent>
        <AnimatedContent delay={0.24} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg"><Link to="/competitions">{t("landing.explore")} <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/login">{t("nav.signIn")}</Link></Button>
        </AnimatedContent>

        <AnimatedContent delay={0.32} className="mt-20 w-full max-w-5xl">
          <div className="relative overflow-hidden rounded-2xl border bg-card/70 p-3 text-start shadow-2xl shadow-primary/5 backdrop-blur-sm">
            <div className="flex items-center gap-2 border-b px-3 py-2"><span className="size-2.5 rounded-full bg-destructive/70" /><span className="size-2.5 rounded-full bg-amber-400/70" /><span className="size-2.5 rounded-full bg-emerald-400/70" /><span className="ms-3 text-xs text-muted-foreground">{t("landing.operations")}</span></div>
            <div className="grid gap-3 p-3 md:grid-cols-[1.1fr_1.9fr]">
              <div className="rounded-xl border bg-background/70 p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{t("landing.workspace")}</p><h2 className="mt-3 text-xl font-semibold"><T>Atlas Sports Collective</T></h2><div className="mt-6 space-y-2">{[t("nav.overview"), t("nav.competitions"), t("landing.participants"), t("landing.resources")].map((item, index) => <div className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${index === 1 ? "bg-primary/10 text-primary" : "text-muted-foreground"}`} key={item}><Check className="size-3.5" />{item}</div>)}</div></div>
              <div className="rounded-xl border bg-background/70 p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-muted-foreground">{t("landing.readiness")}</p><p className="mt-1 text-2xl font-semibold">{t("landing.everything")}</p></div><Zap className="size-5 text-primary" /></div><div className="mt-7 grid gap-3 sm:grid-cols-3">{[t("landing.verifiedTeam"), t("landing.resourcesReady"), t("landing.scheduleReady")].map((item, index) => <div className="rounded-lg border bg-card p-4" key={item}><span className="grid size-8 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{index + 1}</span><p className="mt-5 text-sm font-medium">{item}</p><div className="mt-2 h-1.5 rounded-full bg-primary/25"><div className="h-full rounded-full bg-primary" style={{ width: `${74 + index * 10}%` }} /></div></div>)}</div></div>
            </div>
          </div>
        </AnimatedContent>
      </section>

      <section className="relative border-y bg-card/20 px-5 py-24 sm:px-8" aria-labelledby="capabilities-title">
        <div className="mx-auto max-w-7xl">
          <AnimatedContent><p className="text-sm font-semibold text-primary">{t("landing.organizers")}</p><h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl" id="capabilities-title">{t("landing.capabilitiesTitle")}</h2><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">{t("landing.capabilitiesDescription")}</p></AnimatedContent>
        <div className="mt-12 grid w-full gap-4 text-start md:grid-cols-2 lg:grid-cols-3">
          {foundations.map(({ icon: Icon, title, description }, index) => (
            <AnimatedContent key={title} delay={0.12 + index * 0.08}>
              <SpotlightCard className="h-full rounded-xl border bg-card/65 p-6 backdrop-blur-sm">
                <span className="mb-5 grid size-10 place-items-center rounded-lg border bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-5" /></span>
                <h2 className="font-semibold">{t(title)}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(description)}</p>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div></div>
      </section>

      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8" aria-labelledby="workflow-title">
        <AnimatedContent className="text-center"><p className="text-sm font-semibold text-primary">{t("landing.path")}</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl" id="workflow-title">{t("landing.workflowTitle")}</h2></AnimatedContent>
        <div className="mt-12 grid gap-4 md:grid-cols-3">{workflow.map(({ icon: Icon, label, detail }, index) => <AnimatedContent delay={index * 0.08} key={label}><div className="relative h-full rounded-xl border bg-card/55 p-6"><span className="absolute end-5 top-5 text-4xl font-semibold text-border">0{index + 1}</span><span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span><h3 className="mt-7 text-lg font-semibold">{t(label)}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{t(detail)}</p></div></AnimatedContent>)}</div>
        <AnimatedContent className="mt-16"><div className="overflow-hidden rounded-2xl border bg-primary px-6 py-12 text-center text-primary-foreground shadow-xl shadow-primary/15 sm:px-12"><p className="text-sm font-semibold opacity-75">{t("landing.ready")}</p><h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{t("landing.ctaTitle")}</h2><p className="mx-auto mt-4 max-w-xl opacity-80">{t("landing.ctaDescription")}</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90"><Link to="/register">{t("landing.createAccount")} <ArrowRight className="size-4 rtl:rotate-180" /></Link></Button><Button asChild size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/login">{t("nav.signIn")}</Link></Button></div></div></AnimatedContent>
      </section>
      <footer className="border-t px-5 py-8 text-center text-sm text-muted-foreground sm:px-8">{t("landing.footer")}</footer>
    </main>
  )
}
