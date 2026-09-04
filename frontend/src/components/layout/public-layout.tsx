import { Link, Outlet } from "react-router-dom"
import { ProductMark } from "@/components/common/product-mark"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link aria-label="Competition Hub home" to="/"><ProductMark /></Link>
          <nav aria-label="Public navigation" className="flex items-center gap-1.5">
            <Button asChild variant="ghost"><Link to="/competitions">Competitions</Link></Button>
            <ThemeToggle />
            <Button asChild className="hidden sm:inline-flex" variant="ghost"><Link to="/login">Sign in</Link></Button>
            <Button asChild><Link to="/register">Get started</Link></Button>
          </nav>
        </div>
      </header>
      <div id="main-content" tabIndex={-1}><Outlet /></div>
    </div>
  )
}
