import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowRight, Building2, CalendarClock, CheckCircle2, CircleAlert, LoaderCircle, LogIn, UserPlus } from "lucide-react"
import type { ReactNode } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { queryClient } from "@/app/query-client"
import { AnimatedContent } from "@/components/animations/animated-content"
import { GridBackground } from "@/components/animations/grid-background"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { acceptInvitation, previewInvitation } from "@/features/organizations/api/invitations-api"
import { useAuth } from "@/features/auth/components/auth-provider"
import { isApiError } from "@/lib/errors"
import { toast } from "sonner"
import { useI18n } from "@/features/i18n/i18n-provider"

export function InvitationAcceptancePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { status } = useAuth()
  const { tr } = useI18n()
  const token = searchParams.get("token")?.trim() ?? ""
  const returnTo = `/invitations/accept?token=${encodeURIComponent(token)}`
  const preview = useQuery({
    queryKey: ["invitation-preview", token],
    queryFn: () => previewInvitation(token),
    enabled: token.length > 0,
    retry: false,
  })
  const acceptance = useMutation({
    mutationFn: () => acceptInvitation(token),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["organizations"] })
      toast.success(tr("You joined {{name}}.", { name: result.organization.name }))
      navigate(`/organizations/${result.organization.id}`, { replace: true })
    },
  })

  if (!token || preview.isError) {
    const message = preview.isError && isApiError(preview.error)
      ? preview.error.message
      : "This invitation link is missing its secure token."
    return <InvitationFrame><Alert className="border-destructive/35 bg-destructive/5"><CircleAlert className="size-5 text-destructive" /><AlertTitle><T>Invitation unavailable</T></AlertTitle><AlertDescription>{message} <T>Ask an organization manager to send a new invitation.</T></AlertDescription></Alert><Button asChild className="mt-6 w-full" variant="outline"><Link to="/"><T>Return home</T></Link></Button></InvitationFrame>
  }

  if (preview.isPending || status === "bootstrapping") {
    return <InvitationFrame><div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground" role="status"><LoaderCircle className="size-5 animate-spin text-primary" /><T>Checking your invitation…</T></div></InvitationFrame>
  }

  const invitation = preview.data
  return (
    <InvitationFrame>
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Building2 className="size-6" /></span>
        <Badge><T>Valid invitation</T></Badge>
      </div>
      <p className="mt-7 text-sm font-medium text-primary"><T>Organization invitation</T></p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight"><T>Join</T>{invitation.organizationName}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground"><T>This invitation was sent to</T><strong className="font-medium text-foreground">{invitation.maskedEmail}</strong><T>. You must use that exact, verified email address.</T></p>
      <dl className="mt-6 grid gap-3 rounded-xl border bg-muted/20 p-4 text-sm sm:grid-cols-2">
        <div><dt className="text-muted-foreground"><T>Assigned role</T></dt><dd className="mt-1 font-medium"><EnumText value={invitation.targetRole} /></dd></div>
        <div><dt className="flex items-center gap-1.5 text-muted-foreground"><CalendarClock className="size-4" /><T>Expires</T></dt><dd className="mt-1 font-medium"><DateText value={invitation.expiresAt} options={{ dateStyle: "medium", timeStyle: "short" }} /></dd></div>
      </dl>

      {acceptance.isError && <Alert className="mt-5 border-destructive/35 bg-destructive/5"><CircleAlert className="size-4 text-destructive" /><AlertTitle><T>Invitation could not be accepted</T></AlertTitle><AlertDescription>{isApiError(acceptance.error) ? acceptance.error.message : "Please try again."}</AlertDescription></Alert>}

      {status === "authenticated" ? (
        <div className="mt-7">
          <Button className="w-full" disabled={acceptance.isPending} onClick={() => acceptance.mutate()}>
            {acceptance.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {acceptance.isPending ? "Accepting invitation…" : "Accept invitation"}
          </Button>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground"><T>If you are signed in with a different email, the server will reject the request without creating a membership.</T></p>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          <Button asChild className="w-full"><Link state={{ from: returnTo }} to="/login"><LogIn className="size-4" /><T>Sign in to accept</T><ArrowRight className="ms-auto size-4" /></Link></Button>
          <Button asChild className="w-full" variant="outline"><Link to={`/register/individual?returnTo=${encodeURIComponent(returnTo)}`}><UserPlus className="size-4" /><T>Create an account</T></Link></Button>
          <p className="text-center text-xs leading-5 text-muted-foreground"><T>New users must register with the invited email and verify it before accepting.</T></p>
        </div>
      )}
    </InvitationFrame>
  )
}

function InvitationFrame({ children }: { children: ReactNode }) {
  return <main className="relative min-h-screen overflow-hidden px-5 pb-16 pt-28"><GridBackground /><AnimatedContent className="relative mx-auto max-w-xl rounded-2xl border bg-card/90 p-6 shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-8">{children}</AnimatedContent></main>
}
