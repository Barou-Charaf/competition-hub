import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, Code2, LoaderCircle, Rocket } from "lucide-react"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { createHackathonProject, getHackathonConfig, listHackathonProjects, submitHackathonProject, updateHackathonProject } from "@/features/hackathons/api/hackathons-api"
import { projectSchema } from "@/features/hackathons/schemas/hackathon-schema"
import { isApiError } from "@/lib/errors"

type ProjectValues = z.infer<typeof projectSchema>

export function ParticipantProjectPanel({ competitionId, participantId, participantName, participantStatus, isOwner }: { competitionId: string; participantId: string; participantName: string; participantStatus: string; isOwner: boolean }) {
  const client = useQueryClient()
  const config = useQuery({ queryKey: ["competitions", competitionId, "hackathon-config"], queryFn: () => getHackathonConfig(competitionId), enabled: isOwner && participantStatus === "APPROVED", retry: false })
  const projects = useQuery({ queryKey: ["competitions", competitionId, "hackathon-projects"], queryFn: () => listHackathonProjects(competitionId), enabled: config.isSuccess, retry: false })
  const project = projects.data?.find((item) => item.participantId === participantId)
  const form = useForm<ProjectValues>({ resolver: zodResolver(projectSchema), defaultValues: { title: "", description: "", repositoryUrl: "", demoUrl: "" } })
  useEffect(() => { if (project) form.reset({ title: project.title, description: project.description, repositoryUrl: project.repositoryUrl ?? "", demoUrl: project.demoUrl ?? "" }) }, [form, project])
  const refresh = () => client.invalidateQueries({ queryKey: ["competitions", competitionId, "hackathon-projects"] })
  const save = useMutation({ mutationFn: (value: ProjectValues) => { const input = { participantId, title: value.title, description: value.description, repositoryUrl: value.repositoryUrl || null, demoUrl: value.demoUrl || null }; return project ? updateHackathonProject(project.id, input) : createHackathonProject(competitionId, input) }, onSuccess: async () => { await refresh(); toast.success(project ? "Project updated." : "Project draft created.") } })
  const submit = useMutation({ mutationFn: () => submitHackathonProject(project!.id), onSuccess: async () => { await refresh(); toast.success("Project submitted for judging.") } })
  if (!isOwner || participantStatus !== "APPROVED") return null
  if (config.isPending) return <Skeleton className="h-36 w-full" />
  if (config.isError && isApiError(config.error) && config.error.status === 404) return null
  if (config.isError) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Project workspace unavailable</AlertTitle><AlertDescription>{isApiError(config.error) ? config.error.message : "The project workspace could not be loaded."}</AlertDescription></Alert>
  return <section className="space-y-5 rounded-xl border bg-card/60 p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><Code2 className="size-5 text-primary" />Hackathon project</h2><p className="mt-2 text-sm text-muted-foreground">Build the submission attached to {participantName}. Team-size rules are checked when saving and submitting.</p></div>{project && <Badge>{project.status === "DRAFT" ? "Draft" : "Submitted"}</Badge>}</div>
    {projects.isPending && <Skeleton className="h-32 w-full" />}
    {project?.status === "SUBMITTED" ? <div className="rounded-lg border p-4"><h3 className="font-semibold">{project.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{project.description}</p><div className="mt-3 flex flex-wrap gap-3 text-sm">{project.repositoryUrl && <a className="text-primary hover:underline" href={project.repositoryUrl} rel="noreferrer" target="_blank">Repository</a>}{project.demoUrl && <a className="text-primary hover:underline" href={project.demoUrl} rel="noreferrer" target="_blank">Live demo</a>}</div><p className="mt-4 text-xs text-muted-foreground">Submitted projects are locked. Your competition team can now schedule the pitch and evaluate it.</p></div> : <form className="space-y-4" onSubmit={form.handleSubmit((value) => save.mutate(value))}><Field label="Project title" htmlFor="project-title" error={form.formState.errors.title?.message}><Input id="project-title" {...form.register("title")} /></Field><Field label="Description" htmlFor="project-description" error={form.formState.errors.description?.message}><Textarea id="project-description" rows={5} {...form.register("description")} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Repository URL (optional)" htmlFor="project-repo" error={form.formState.errors.repositoryUrl?.message}><Input id="project-repo" placeholder="https://github.com/…" {...form.register("repositoryUrl")} /></Field><Field label="Demo URL (optional)" htmlFor="project-demo" error={form.formState.errors.demoUrl?.message}><Input id="project-demo" placeholder="https://…" {...form.register("demoUrl")} /></Field></div>{save.isError && <p className="text-sm text-destructive">{isApiError(save.error) ? save.error.message : "The project could not be saved."}</p>}<div className="flex flex-wrap gap-2"><Button disabled={save.isPending} type="submit">{save.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Code2 className="size-4" />}{project ? "Save changes" : "Create draft"}</Button>{project && <Button disabled={submit.isPending} onClick={() => { if (window.confirm("Submit this project? It cannot be edited afterward.")) submit.mutate() }} type="button" variant="outline">{submit.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Rocket className="size-4" />}Submit project</Button>}</div>{submit.isError && <p className="text-sm text-destructive">{isApiError(submit.error) ? submit.error.message : "The project could not be submitted."}</p>}</form>}
  </section>
}
