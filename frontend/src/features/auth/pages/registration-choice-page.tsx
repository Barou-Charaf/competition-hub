import { ArrowRight, Building2, UserRound } from "lucide-react"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"
import { SpotlightCard } from "@/components/animations/spotlight-card"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/features/i18n/i18n-provider"

const choices = [
  { to: "/register/individual", icon: UserRound, title: "auth.individualTitle" as const, description: "auth.individualDescription" as const },
  { to: "/register/organization", icon: Building2, title: "auth.organizationTitle" as const, description: "auth.organizationDescription" as const },
]

export function RegistrationChoicePage() {
  const { t } = useI18n()
  return (
    <main className="relative min-h-screen overflow-hidden px-5 pb-16 pt-32">
      <GridBackground />
      <div className="relative mx-auto max-w-4xl">
        <AnimatedContent className="text-center">
          <p className="text-sm font-medium text-primary">{t("auth.chooseEyebrow")}</p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{t("auth.chooseTitle")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t("auth.chooseDescription")}</p>
        </AnimatedContent>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {choices.map(({ to, icon: Icon, title, description }, index) => (
            <AnimatedContent key={to} delay={0.08 + index * 0.08}>
              <SpotlightCard className="flex h-full flex-col rounded-xl border bg-card/85 p-7 backdrop-blur-xl">
                <span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
                <h2 className="mt-6 text-lg font-semibold">{t(title)}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{t(description)}</p>
                <Button asChild className="mt-7 justify-between" variant="outline"><Link to={to}>{t("common.continue")} <ArrowRight className="size-4 rtl:rotate-180" /></Link></Button>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
        <p className="relative mt-8 text-center text-sm text-muted-foreground">{t("auth.alreadyAccount")} <Link className="font-medium text-primary hover:underline" to="/login">{t("nav.signIn")}</Link></p>
      </div>
    </main>
  )
}
