import { AlertTriangle, ArrowLeft } from "lucide-react"
import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function RouteError() {
  const error = useRouteError()
  const notFound = error == null || (isRouteErrorResponse(error) && error.status === 404)
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
      <section className="max-w-md text-center">
        <span className="mx-auto mb-5 grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive"><AlertTriangle /></span>
        <h1 className="text-2xl font-semibold">{notFound ? "Page not found" : "Something went wrong"}</h1>
        <p className="mt-3 text-muted-foreground">{notFound ? "The page you requested does not exist or has moved." : "The application could not display this page. Please return and try again."}</p>
        <Button asChild className="mt-7" variant="outline"><Link to="/"><ArrowLeft className="size-4" />Return home</Link></Button>
      </section>
    </main>
  )
}
