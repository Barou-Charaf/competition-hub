import type { ReactNode } from "react"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"

export function AuthPanel({ eyebrow, title, description, children, footer }: {
  eyebrow: string; title: string; description: string; children: ReactNode; footer?: ReactNode
}) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 pb-12 pt-28 sm:pt-32">
      <GridBackground />
      <AnimatedContent className="relative w-full max-w-md">
        <section className="rounded-xl border bg-card/90 p-6 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-8">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-7 border-t pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
        </section>
      </AnimatedContent>
    </main>
  )
}
