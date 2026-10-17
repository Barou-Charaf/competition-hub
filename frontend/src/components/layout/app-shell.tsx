import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { ChevronDown, LoaderCircle, LogOut, Menu, UserRound } from "lucide-react"
import { Link, Outlet } from "react-router-dom"
import { AppNavigation } from "@/components/layout/app-navigation"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useAuth } from "@/features/auth/components/auth-provider"
import { useLogout } from "@/features/auth/hooks/use-logout"
import { useI18n } from "@/features/i18n/i18n-provider"
import { LanguageSwitcher } from "@/features/i18n/language-switcher"
import { OrganizationSwitcher } from "@/features/organizations/components/organization-switcher"
import { NotificationMenu } from "@/features/notifications/components/notification-menu"

export function AppShell() {
  const { user } = useAuth()
  const logout = useLogout()
  const { direction, t } = useI18n()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="skip-link" href="#main-content">{t("common.skip")}</a>
      <aside className={`fixed inset-y-0 hidden w-64 bg-card/40 p-5 lg:block ${direction === "rtl" ? "right-0 border-l" : "left-0 border-r"}`}>
        <AppNavigation />
      </aside>
      <div className={direction === "rtl" ? "lg:pr-64" : "lg:pl-64"}>
        <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-background/85 px-4 backdrop-blur-xl sm:px-7">
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild><Button aria-label={t("nav.open")} size="icon" variant="ghost"><Menu className="size-5" /></Button></SheetTrigger>
              <SheetContent className={direction === "rtl" ? "left-auto right-0 border-l border-r-0" : undefined}><SheetTitle className="sr-only">{t("nav.application")}</SheetTitle><AppNavigation /></SheetContent>
            </Sheet>
          </div>
          <OrganizationSwitcher />
          <div className="ms-auto flex items-center gap-1.5">
            <LanguageSwitcher compact />
            <ThemeToggle />
            <NotificationMenu />
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button type="button" className="ms-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-start hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-sm font-semibold text-primary">{user?.name.charAt(0).toUpperCase()}</span>
                  <span className="hidden sm:block"><span className="block max-w-36 truncate text-sm font-medium">{user?.name}</span><span className="block max-w-36 truncate text-xs text-muted-foreground">{user?.email}</span></span>
                  <ChevronDown aria-hidden="true" className="hidden size-4 text-muted-foreground sm:block" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" className="z-50 min-w-52 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
                  <DropdownMenu.Label className="px-2 py-2 text-xs font-medium text-muted-foreground">{t("nav.signedInAs", { email: user?.email ?? "" })}</DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item asChild><Link className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent" to="/profile"><UserRound className="size-4" />{t("nav.profile")}</Link></DropdownMenu.Item>
                  <DropdownMenu.Item disabled={logout.isPending} onSelect={() => logout.mutate()}
                    className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent disabled:opacity-50">
                    {logout.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}
                    {logout.isPending ? t("nav.signingOut") : t("nav.signOut")}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-5 sm:p-8" id="main-content" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  )
}
