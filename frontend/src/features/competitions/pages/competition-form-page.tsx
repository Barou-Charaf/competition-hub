import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CircleAlert } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CompetitionForm } from "@/features/competitions/components/competition-form"
import { getCompetition } from "@/features/competitions/api/competitions-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"

export function CompetitionFormPage() {
  const { organization, capabilities } = useOrganizationWorkspace()
  const { competitionId } = useParams()
  const competition = useQuery({ queryKey: ["competitions", competitionId], queryFn: () => getCompetition(competitionId!), enabled: !!competitionId, retry: false })
  if (!capabilities.includes("MANAGE_COMPETITIONS")) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Management access required</T></AlertTitle><AlertDescription><T>Your organization role can view competitions but cannot create or edit them.</T></AlertDescription></Alert>
  if (competitionId && competition.isPending) return <Skeleton className="h-[34rem] w-full" />
  if (competitionId && (competition.isError || !competition.data)) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Competition unavailable</T></AlertTitle><AlertDescription><T>The competition does not exist or is outside this organization.</T></AlertDescription></Alert>
  if (competition.data && (competition.data.organizationId !== organization.id || competition.data.status !== "DRAFT")) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Draft cannot be edited</T></AlertTitle><AlertDescription><T>Only a draft belonging to this organization can be changed.</T></AlertDescription></Alert>

  return <section className="mx-auto max-w-4xl"><Button asChild className="mb-5" size="sm" variant="ghost"><Link to={competitionId ? `/organizations/${organization.id}/competitions/${competitionId}` : `/organizations/${organization.id}/competitions`}><ArrowLeft className="size-4" /><T>Back</T></Link></Button><div className="mb-6"><h2 className="text-2xl font-semibold">{competitionId ? "Edit competition draft" : "Create competition"}</h2><p className="mt-2 text-sm text-muted-foreground"><T>Configure the dates, registration period, capacity, visibility, and sports rules for this competition.</T></p></div><CompetitionForm competition={competition.data} organizationId={organization.id} /></section>
}
