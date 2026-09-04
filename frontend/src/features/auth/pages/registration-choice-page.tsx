import { ArrowRight, Building2, UserRound } from "lucide-react"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"
import { SpotlightCard } from "@/components/animations/spotlight-card"
import { Button } from "@/components/ui/button"

const choices = [
  { to: "/register/individual", icon: UserRound, title: "Register as an individual", description: "Create your personal account to participate, judge, or join organizations." },
  { to: "/register/organization", icon: Building2, title: "Register an organization", description: "Begin with a personal account. After verification, you can submit an organization application." },
]

export function RegistrationChoicePage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-5 pb-16 pt-32">
      <GridBackground />
      <div className="relative mx-auto max-w-4xl">
        <AnimatedContent className="text-center">
          <p className="text-sm font-medium text-primary">Create your account</p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">How will you use Competition Hub?</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Every journey starts with a secure personal account and verified email.</p>
        </AnimatedContent>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {choices.map(({ to, icon: Icon, title, description }, index) => (
            <AnimatedContent key={to} delay={0.08 + index * 0.08}>
              <SpotlightCard className="flex h-full flex-col rounded-xl border bg-card/85 p-7 backdrop-blur-xl">
                <span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
                <h2 className="mt-6 text-lg font-semibold">{title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{description}</p>
                <Button asChild className="mt-7 justify-between" variant="outline"><Link to={to}>Continue <ArrowRight className="size-4" /></Link></Button>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
        <p className="relative mt-8 text-center text-sm text-muted-foreground">Already have an account? <Link className="font-medium text-primary hover:underline" to="/login">Sign in</Link></p>
      </div>
    </main>
  )
}
