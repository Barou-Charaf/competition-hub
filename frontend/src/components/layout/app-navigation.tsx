import { Home, Bell, Building2, ClipboardCheck, ClipboardList, Gauge, LayoutDashboard, ShieldCheck, UserRound, UsersRound } from "lucide-react"
import { NavLink } from "react-router-dom"
import { ProductMark } from "@/components/common/product-mark"
import { useAuth } from "@/features/auth/components/auth-provider"
import { useI18n } from "@/features/i18n/i18n-provider"
import { cn } from "@/lib/utils"

const links = [
  { to: "/dashboard", label: "nav.overview" as const, icon: LayoutDashboard },
  { to: "/applications", label: "nav.applications" as const, icon: ClipboardList },
  { to: "/organizations", label: "nav.organizations" as const, icon: Building2 },
  { to: "/participants", label: "nav.registrations" as const, icon: UsersRound },
  { to: "/notifications", label: "nav.notifications" as const, icon: Bell },
  { to: "/profile", label: "nav.profile" as const, icon: UserRound },
]

export function AppNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  const { t, tr } = useI18n()
  return (
    <div className="flex h-full flex-col">
      <div className="px-2 pb-7"><ProductMark /></div>
      <nav aria-label={t("nav.application")} className="space-y-1">
        <NavLink end to="/" onClick={onNavigate} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"><Home aria-hidden="true" className="size-4" />{tr("Back to home")}</NavLink>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate}
            className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", isActive && "bg-accent text-foreground")}>
            <Icon aria-hidden="true" className="size-4" />{t(label)}
          </NavLink>
        ))}
      </nav>
      {user?.platformRoles.includes("PLATFORM_ADMIN") && (
        <div className="mt-7 border-t pt-6">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t("nav.platform")}</p>
          {[{ to: "/platform", label: "nav.adminDashboard" as const, icon: Gauge, end: true }, { to: "/platform/applications", label: "nav.reviewQueue" as const, icon: ClipboardCheck }, { to: "/platform/organizations", label: "nav.organizations" as const, icon: ShieldCheck }].map(({ to, label, icon: Icon, end }) => <NavLink key={to} end={end} to={to} onClick={onNavigate}
            className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", isActive && "bg-accent text-foreground")}>
            <Icon aria-hidden="true" className="size-4" />{t(label)}
          </NavLink>)}
        </div>
      )}
      <div className="mt-auto rounded-lg border bg-card/60 p-3 text-xs leading-5 text-muted-foreground">
        {t("nav.tagline")}
      </div>
    </div>
  )
}
