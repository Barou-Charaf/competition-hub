import { T } from "@/features/i18n/translated-text"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { LoaderCircle } from "lucide-react"
import { useAuth } from "@/features/auth/components/auth-provider"

function SessionLoader() {
  return (
    <main className="grid min-h-screen place-items-center bg-background text-foreground">
      <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
        <T>Restoring your session…</T></div>
    </main>
  )
}

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === "bootstrapping") return <SessionLoader />
  if (status === "anonymous") {
    return <Navigate replace state={{ from: `${location.pathname}${location.search}` }} to="/login" />
  }
  return <Outlet />
}

export function RequirePlatformAdmin() {
  const { user } = useAuth()
  if (!user?.platformRoles.includes("PLATFORM_ADMIN")) return <Navigate replace to="/dashboard" />
  return <Outlet />
}

export function AnonymousOnly() {
  const { status } = useAuth()
  if (status === "bootstrapping") return <SessionLoader />
  if (status === "authenticated") return <Navigate replace to="/dashboard" />
  return <Outlet />
}
