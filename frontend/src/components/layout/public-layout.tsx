import { useAuth } from "@/features/auth/components/auth-provider"
import { Skeleton } from "@/components/ui/skeleton"
import { Link, Outlet } from "react-router-dom"
import { ProductMark } from "@/components/common/product-mark"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/features/i18n/i18n-provider"
import { LanguageSwitcher } from "@/features/i18n/language-switcher"

export function PublicLayout() {
  const { t, tr } = useI18n()
  const { status } = useAuth()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="skip-link" href="#main-content">{t("common.skip")}</a>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link aria-label={t("nav.home")} to="/"><ProductMark className="[&>span:last-child]:hidden min-[400px]:[&>span:last-child]:inline" /></Link>
          <nav aria-label={t("nav.public")} className="flex items-center gap-1.5">
            <Button asChild className="hidden md:inline-flex" variant="ghost"><Link to="/competitions">{t("nav.competitions")}</Link></Button>
            <LanguageSwitcher compact />
            <ThemeToggle />
            {status === "authenticated" ? <Button asChild><Link to="/dashboard">{tr("Access workspace")}</Link></Button> : status === "anonymous" ? <><Button asChild className="hidden sm:inline-flex" variant="ghost"><Link to="/login">{t("nav.signIn")}</Link></Button><Button asChild><Link to="/register">{t("nav.getStarted")}</Link></Button></> : <Skeleton className="h-9 w-28" aria-label={tr("Checking your session")} />}
          </nav>
        </div>
      </header>
      <div id="main-content" tabIndex={-1}><Outlet /></div>
    </div>
  )
}
