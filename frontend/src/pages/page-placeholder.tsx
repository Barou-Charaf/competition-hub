import { T } from "@/features/i18n/translated-text"
import { Construction } from "lucide-react"
import { useLocation } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"

const labels: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/applications": "Organization applications",
  "/organizations": "Organizations",
  "/notifications": "Notifications",
  "/platform": "Platform administration",
  "/platform/applications": "Platform application queue",
  "/platform/organizations": "Platform organizations",
}

export function PagePlaceholder() {
  const { pathname } = useLocation()
  const title = labels[pathname] ?? (pathname.startsWith("/platform/applications/") ? "Application review" : pathname.includes("members") ? "Organization members" : pathname.includes("invitations") ? "Organization invitations" : pathname.includes("audit") ? "Organization audit log" : "Organization workspace")
  return (
    <AnimatedContent>
      <div className="mb-8"><p className="text-sm font-medium text-primary"><T>Competition Hub</T></p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h1></div>
      <section className="rounded-xl border border-dashed bg-card/35 p-10 text-center sm:p-16">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Construction aria-hidden="true" className="size-5" /></span>
        <h2 className="mt-5 font-semibold"><T>Route foundation ready</T></h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground"><T>This protected route is connected to the shared shell and session guard. Its real feature UI will be added in the specified implementation step.</T></p>
      </section>
    </AnimatedContent>
  )
}
