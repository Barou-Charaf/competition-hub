import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, CircleAlert, Clock3, MailCheck } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { verifyGuestRegistration } from "@/features/public-competitions/api/public-competitions-api"
import { isApiError } from "@/lib/errors"

export function GuestRegistrationStatusPage() {
  const [search] = useSearchParams()
  const token = search.get("token") ?? ""
  const status = useQuery({ queryKey: ["public", "guest-registration", token], queryFn: () => verifyGuestRegistration(token), enabled: !!token, retry: false })
  if (!token) return <main className="mx-auto max-w-2xl px-5 pt-32"><Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Missing registration link</AlertTitle><AlertDescription>Open the complete private link from your verification email.</AlertDescription></Alert></main>
  if (status.isPending) return <main className="mx-auto max-w-2xl space-y-4 px-5 pt-32"><Skeleton className="mx-auto h-12 w-12 rounded-full" /><Skeleton className="mx-auto h-9 w-80" /><Skeleton className="h-48 w-full" /></main>
  if (status.isError || !status.data) return <main className="mx-auto max-w-2xl px-5 pt-32"><Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Link unavailable</AlertTitle><AlertDescription>{isApiError(status.error) ? status.error.message : "This registration link is invalid or expired."}</AlertDescription><Button asChild className="mt-4"><Link to="/competitions">Browse competitions</Link></Button></Alert></main>
  const value = status.data
  return <main className="mx-auto grid min-h-screen max-w-2xl place-items-center px-5 pt-16"><section className="w-full rounded-2xl border bg-card/75 p-8"><MailCheck className="size-11 text-primary" /><div className="mt-5 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-semibold">Email verified</h1><Badge>{value.status.toLowerCase()}</Badge></div><p className="mt-3 leading-7 text-muted-foreground">Your entry for <strong className="text-foreground">{value.competitionName}</strong> is now securely linked to this private URL.</p><dl className="mt-7 grid gap-4 rounded-xl border p-5 sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">Entry</dt><dd className="mt-1 font-medium">{value.displayName}</dd></div><div><dt className="text-xs text-muted-foreground">Type and size</dt><dd className="mt-1 font-medium">{value.type.toLowerCase()} · {value.teamSize} {value.teamSize === 1 ? "person" : "people"}</dd></div><div><dt className="text-xs text-muted-foreground">Email</dt><dd className="mt-1 flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-emerald-500" />Verified</dd></div><div><dt className="text-xs text-muted-foreground">Review status</dt><dd className="mt-1 flex items-center gap-2 font-medium"><Clock3 className="size-4 text-primary" />{value.status === "PENDING" ? "Awaiting organizer review" : value.status.toLowerCase()}</dd></div></dl>{value.rejectionReason && <Alert className="mt-5 border-destructive/40"><AlertTitle>Organizer response</AlertTitle><AlertDescription>{value.rejectionReason}</AlertDescription></Alert>}<p className="mt-5 text-xs leading-5 text-muted-foreground">Keep this URL private. Reopen it at any time within seven days to see the latest review status.</p><Button asChild className="mt-6"><Link to={`/competitions/${value.competitionSlug}`}>View competition</Link></Button></section></main>
}
