import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { ChevronDown, LoaderCircle, LogOut, Menu, UserRound } from "lucide-react"
import { Outlet } from "react-router-dom"
import { AppNavigation } from "@/components/layout/app-navigation"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useAuth } from "@/features/auth/components/auth-provider"
import { useLogout } from "@/features/auth/hooks/use-logout"
import { OrganizationSwitcher } from "@/features/organizations/components/organization-switcher"
import { NotificationMenu } from "@/features/notifications/components/notification-menu"

export function AppShell() {
  const { user } = useAuth()
  const logout = useLogout()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card/40 p-5 lg:block">
        <AppNavigation />
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-background/85 px-4 backdrop-blur-xl sm:px-7">
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild><Button aria-label="Open navigation" size="icon" variant="ghost"><Menu className="size-5" /></Button></SheetTrigger>
              <SheetContent><SheetTitle className="sr-only">Application navigation</SheetTitle><AppNavigation /></SheetContent>
            </Sheet>
          </div>
          <OrganizationSwitcher />
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <NotificationMenu />
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button type="button" className="ml-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-sm font-semibold text-primary">{user?.name.charAt(0).toUpperCase()}</span>
                  <span className="hidden sm:block"><span className="block max-w-36 truncate text-sm font-medium">{user?.name}</span><span className="block max-w-36 truncate text-xs text-muted-foreground">{user?.email}</span></span>
                  <ChevronDown aria-hidden="true" className="hidden size-4 text-muted-foreground sm:block" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" className="z-50 min-w-52 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
                  <DropdownMenu.Label className="px-2 py-2 text-xs font-medium text-muted-foreground">Signed in as {user?.email}</DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent">
                    <UserRound className="size-4" />Profile
                  </DropdownMenu.Item>
                  <DropdownMenu.Item disabled={logout.isPending} onSelect={() => logout.mutate()}
                    className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent disabled:opacity-50">
                    {logout.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}
                    {logout.isPending ? "Signing out…" : "Sign out"}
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
