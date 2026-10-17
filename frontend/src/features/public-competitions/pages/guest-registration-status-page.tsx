import { EnumText, T } from "@/features/i18n/translated-text"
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
  if (!token) return <main className="mx-auto max-w-2xl px-5 pt-32"><Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Missing registration link</T></AlertTitle><AlertDescription><T>Open the complete private link from your verification email.</T></AlertDescription></Alert></main>
  if (status.isPending) return <main className="mx-auto max-w-2xl space-y-4 px-5 pt-32"><Skeleton className="mx-auto h-12 w-12 rounded-full" /><Skeleton className="mx-auto h-9 w-80" /><Skeleton className="h-48 w-full" /></main>
  if (status.isError || !status.data) return <main className="mx-auto max-w-2xl px-5 pt-32"><Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Link unavailable</T></AlertTitle><AlertDescription>{isApiError(status.error) ? status.error.message : "This registration link is invalid or expired."}</AlertDescription><Button asChild className="mt-4"><Link to="/competitions"><T>Browse competitions</T></Link></Button></Alert></main>
  const value = status.data
  return <main className="mx-auto grid min-h-screen max-w-2xl place-items-center px-5 pt-16"><section className="w-full rounded-2xl border bg-card/75 p-8"><MailCheck className="size-11 text-primary" /><div className="mt-5 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-semibold"><T>Email verified</T></h1><Badge><EnumText value={value.status} /></Badge></div><p className="mt-3 leading-7 text-muted-foreground"><T>Your entry for</T><strong className="text-foreground">{value.competitionName}</strong> <T>is now securely linked to this private URL.</T></p><dl className="mt-7 grid gap-4 rounded-xl border p-5 sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground"><T>Entry</T></dt><dd className="mt-1 font-medium">{value.displayName}</dd></div><div><dt className="text-xs text-muted-foreground"><T>Type and size</T></dt><dd className="mt-1 font-medium"><EnumText value={value.type} /> · {value.teamSize} {value.teamSize === 1 ? <T>person</T> : <T>people</T>}</dd></div><div><dt className="text-xs text-muted-foreground"><T>Email</T></dt><dd className="mt-1 flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-emerald-500" /><T>Verified</T></dd></div><div><dt className="text-xs text-muted-foreground"><T>Review status</T></dt><dd className="mt-1 flex items-center gap-2 font-medium"><Clock3 className="size-4 text-primary" />{value.status === "PENDING" ? <T>Awaiting organizer review</T> : <EnumText value={value.status} />}</dd></div></dl>{value.rejectionReason && <Alert className="mt-5 border-destructive/40"><AlertTitle><T>Organizer response</T></AlertTitle><AlertDescription>{value.rejectionReason}</AlertDescription></Alert>}<p className="mt-5 text-xs leading-5 text-muted-foreground"><T>Keep this URL private. Reopen it at any time within seven days to see the latest review status.</T></p><Button asChild className="mt-6"><Link to={`/competitions/${value.competitionSlug}`}><T>View competition</T></Link></Button></section></main>
}
