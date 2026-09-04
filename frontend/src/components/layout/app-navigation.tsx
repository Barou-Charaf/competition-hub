import { Bell, Building2, ClipboardCheck, ClipboardList, Gauge, LayoutDashboard, ShieldCheck, UsersRound } from "lucide-react"
import { NavLink } from "react-router-dom"
import { ProductMark } from "@/components/common/product-mark"
import { useAuth } from "@/features/auth/components/auth-provider"
import { cn } from "@/lib/utils"

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: ClipboardList },
  { to: "/organizations", label: "Organizations", icon: Building2 },
  { to: "/participants", label: "My registrations", icon: UsersRound },
  { to: "/notifications", label: "Notifications", icon: Bell },
]

export function AppNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  return (
    <div className="flex h-full flex-col">
      <div className="px-2 pb-7"><ProductMark /></div>
      <nav aria-label="Application navigation" className="space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate}
            className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", isActive && "bg-accent text-foreground")}>
            <Icon aria-hidden="true" className="size-4" />{label}
          </NavLink>
        ))}
      </nav>
      {user?.platformRoles.includes("PLATFORM_ADMIN") && (
        <div className="mt-7 border-t pt-6">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Platform</p>
          {[{ to: "/platform", label: "Admin dashboard", icon: Gauge, end: true }, { to: "/platform/applications", label: "Review queue", icon: ClipboardCheck }, { to: "/platform/organizations", label: "Organizations", icon: ShieldCheck }].map(({ to, label, icon: Icon, end }) => <NavLink key={to} end={end} to={to} onClick={onNavigate}
            className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", isActive && "bg-accent text-foreground")}>
            <Icon aria-hidden="true" className="size-4" />{label}
          </NavLink>)}
        </div>
      )}
      <div className="mt-auto rounded-lg border bg-card/60 p-3 text-xs leading-5 text-muted-foreground">
        Identity, organizations, and competition operations
      </div>
    </div>
  )
}
