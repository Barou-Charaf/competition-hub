import { T } from "@/features/i18n/translated-text"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight, Check, CircleAlert, Download, FileCheck2, FileUp, Image, LoaderCircle, Save, Trash2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { createApplication, deleteApplicationDocument, deleteApplicationLogo, downloadApplicationDocument, getApplicationLogo, getApplicationLogoContent, getMyApplication, listApplicationDocuments, submitApplication, updateApplication, uploadApplicationDocument, uploadApplicationLogo } from "@/features/applications/api/applications-api"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { applicationSchema, organizationTypes, type ApplicationFormValues } from "@/features/applications/schemas/application-schema"
import type { ApplicationDocument, OrganizationApplication } from "@/features/applications/types/application"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

const steps = ["Organization type", "Basic information", "Contact information", "Documents", "Review & submit"]
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
const defaultValues: ApplicationFormValues = { organizationType: "SPORTS_CLUB", proposedName: "", description: "", registrationNumber: "", officialEmail: "", phone: "", address: "", city: "", website: "" }

function valuesFromApplication(value: OrganizationApplication): ApplicationFormValues {
  return { organizationType: value.organizationType, proposedName: value.proposedName, description: value.description, registrationNumber: value.registrationNumber ?? "", officialEmail: value.officialEmail, phone: value.phone, address: value.address, city: value.city, website: value.website ?? "" }
}

function readableType(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url; anchor.download = filename; anchor.click()
  URL.revokeObjectURL(url)
}

function LogoPreview({ applicationId, updatedAt }: { applicationId: string; updatedAt: string }) {
  const content = useQuery({ queryKey: ["organization-application-logo-content", applicationId, updatedAt], queryFn: () => getApplicationLogoContent(applicationId) })
  const url = useMemo(() => content.data ? URL.createObjectURL(content.data) : null, [content.data])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return <div className="grid aspect-video max-w-sm place-items-center overflow-hidden rounded-lg border bg-muted/30">{url ? <img alt="Organization logo preview" className="h-full w-full object-contain" src={url} /> : <LoaderCircle className="size-5 animate-spin text-muted-foreground" />}</div>
}

export function ApplicationWizardPage() {
  const { tr } = useI18n()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(searchParams.get("step") === "documents" ? 3 : 0)
  const [activeApplication, setActiveApplication] = useState<OrganizationApplication | null>(null)
  const [documentType, setDocumentType] = useState("LEGAL_REGISTRATION")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedLogo, setSelectedLogo] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const application = useQuery({ queryKey: ["organization-application", id], queryFn: () => getMyApplication(id!), enabled: !!id })
  const form = useForm<ApplicationFormValues>({ resolver: zodResolver(applicationSchema), defaultValues, mode: "onBlur" })
  const values = useWatch({ control: form.control })

  useEffect(() => {
    if (!application.data) return
    if (application.data.status !== "DRAFT" && application.data.status !== "NEEDS_MORE_INFORMATION") {
      void navigate(`/applications/${application.data.id}`, { replace: true })
      return
    }
    form.reset(valuesFromApplication(application.data))
  }, [application.data, form, navigate])

  const currentApplication = activeApplication ?? application.data ?? null
  const applicationId = currentApplication?.id
  const documents = useQuery({ queryKey: ["organization-application-documents", applicationId], queryFn: () => listApplicationDocuments(applicationId!), enabled: !!applicationId })
  const logo = useQuery({ queryKey: ["organization-application-logo", applicationId], queryFn: () => getApplicationLogo(applicationId!), enabled: !!applicationId })
  const documentCount = documents.data?.length ?? 0

  async function validateAndAdvance(fields: (keyof ApplicationFormValues)[]) {
    if (await form.trigger(fields)) setStep((current) => Math.min(current + 1, 4))
  }

  const saveDetails = form.handleSubmit(async (values) => {
    setSaving(true)
    setRequestError(null)
    try {
      const saved = currentApplication ? await updateApplication(currentApplication.id, values) : await createApplication(values)
      setActiveApplication(saved)
      await queryClient.invalidateQueries({ queryKey: ["organization-applications", "mine"] })
      if (!id) {
        setStep(3)
        void navigate(`/applications/${saved.id}/edit?step=documents`, { replace: true })
      } else {
        setStep(3)
        toast.success(tr("Draft saved."))
      }
    } catch (error) {
      if (!mapServerFieldErrors(error, form.setError)) setRequestError(isApiError(error) ? error.message : "The draft could not be saved.")
    } finally { setSaving(false) }
  })

  async function uploadDocument() {
    if (!currentApplication || !selectedFile) return
    if (selectedFile.size > 10 * 1024 * 1024) { setRequestError("The document must be 10 MB or smaller."); return }
    if (!["application/pdf", "image/png", "image/jpeg"].includes(selectedFile.type)) { setRequestError("Choose a PDF, PNG, or JPEG document."); return }
    setUploading(true); setRequestError(null)
    try {
      await uploadApplicationDocument(currentApplication.id, documentType, selectedFile)
      await queryClient.invalidateQueries({ queryKey: ["organization-application-documents", currentApplication.id] })
      setSelectedFile(null); toast.success(tr("Document uploaded securely."))
    } catch (error) { setRequestError(isApiError(error) ? error.message : "The document could not be uploaded.") }
    finally { setUploading(false) }
  }

  async function removeDocument(document: ApplicationDocument) {
    if (!currentApplication) return
    try { await deleteApplicationDocument(currentApplication.id, document.id); await queryClient.invalidateQueries({ queryKey: ["organization-application-documents", currentApplication.id] }); toast.success(tr("Document removed.")) }
    catch (error) { setRequestError(isApiError(error) ? error.message : "The document could not be removed.") }
  }

  async function uploadLogo() {
    if (!currentApplication || !selectedLogo) return
    if (selectedLogo.size > 5 * 1024 * 1024) { setRequestError("The logo must be 5 MB or smaller."); return }
    if (!["image/png", "image/jpeg", "image/webp"].includes(selectedLogo.type)) { setRequestError("Choose a PNG, JPEG, or WEBP logo."); return }
    setUploadingLogo(true); setRequestError(null)
    try { await uploadApplicationLogo(currentApplication.id, selectedLogo); setSelectedLogo(null); await queryClient.invalidateQueries({ queryKey: ["organization-application-logo", currentApplication.id] }); toast.success(tr("Organization logo saved.")) }
    catch (error) { setRequestError(isApiError(error) ? error.message : "The logo could not be uploaded.") }
    finally { setUploadingLogo(false) }
  }

  async function removeLogo() {
    if (!currentApplication) return
    try { await deleteApplicationLogo(currentApplication.id); await queryClient.invalidateQueries({ queryKey: ["organization-application-logo", currentApplication.id] }); queryClient.removeQueries({ queryKey: ["organization-application-logo-content", currentApplication.id] }); toast.success(tr("Organization logo removed.")) }
    catch (error) { setRequestError(isApiError(error) ? error.message : "The logo could not be removed.") }
  }

  async function downloadDocument(documentId: string, filename: string) {
    if (!currentApplication) return
    try { saveBlob(await downloadApplicationDocument(currentApplication.id, documentId), filename) }
    catch (error) { setRequestError(isApiError(error) ? error.message : "The document could not be downloaded.") }
  }

  async function submit() {
    if (!currentApplication) return
    setSubmitting(true); setRequestError(null)
    try {
      await submitApplication(currentApplication.id)
      await queryClient.invalidateQueries({ queryKey: ["organization-applications"] })
      toast.success(tr("Application submitted for review."))
      void navigate(`/applications/${currentApplication.id}`, { replace: true })
    } catch (error) { setRequestError(isApiError(error) ? error.message : "The application could not be submitted.") }
    finally { setSubmitting(false) }
  }

  if (id && application.isPending) return <div className="space-y-5"><Skeleton className="h-8 w-72" /><Skeleton className="h-16 w-full" /><Skeleton className="h-96 w-full" /></div>
  if (id && application.isError) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Draft unavailable</T></AlertTitle><AlertDescription><T>It may not exist, or you may not have access to edit it.</T></AlertDescription></Alert>

  return <div className="mx-auto max-w-4xl space-y-6">
    <Button asChild size="sm" variant="ghost"><Link to="/applications"><ArrowLeft className="size-4" /><T>Back to applications</T></Link></Button>
    <header><p className="text-sm font-medium text-primary">{tr("Organization verification")}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{tr(currentApplication ? "Complete your application" : "Apply for an organization")}</h1><p className="mt-2 text-muted-foreground">{tr("Your personal account remains separate. The organization is created only after platform approval.")}</p></header>
    {currentApplication?.status === "NEEDS_MORE_INFORMATION" && <Alert className="border-orange-500/40 bg-orange-500/5"><CircleAlert className="mb-2 size-4 text-orange-500" /><AlertTitle><T>More information required</T></AlertTitle><AlertDescription>{currentApplication.reviewMessage || "Review and update the requested information before resubmitting."}</AlertDescription></Alert>}
    <ol className="grid grid-cols-5 gap-1" aria-label={tr("Application progress")}>{steps.map((label, index) => <li className="min-w-0" key={label}><button type="button" onClick={() => index < step && setStep(index)} className="w-full text-start" disabled={index > step}><span className={`block h-1.5 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} /><span className={`mt-2 hidden text-xs sm:block ${index === step ? "font-medium text-foreground" : "text-muted-foreground"}`}>{tr(label ?? "")}</span></button></li>)}</ol>
    {requestError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Action could not be completed</T></AlertTitle><AlertDescription>{requestError}</AlertDescription></Alert>}
    <section className="rounded-xl border bg-card/60 p-5 shadow-sm sm:p-7">
      {step === 0 && <div><h2 className="text-xl font-semibold">{tr("What kind of organization are you registering?")}</h2><p className="mt-2 text-sm text-muted-foreground">{tr("Choose the closest legal or operating structure.")}</p><div className="mt-7"><Field label="Organization type" htmlFor="organizationType" error={form.formState.errors.organizationType?.message}><select id="organizationType" className={selectClass} {...form.register("organizationType")}>{organizationTypes.map((type) => <option key={type} value={type}>{tr(readableType(type))}</option>)}</select></Field></div><div className="mt-8 flex justify-end"><Button onClick={() => void validateAndAdvance(["organizationType"])}><T>Continue</T><ArrowRight className="size-4 rtl:rotate-180" /></Button></div></div>}
      {step === 1 && <div><h2 className="text-xl font-semibold">{tr("Basic information")}</h2><p className="mt-2 text-sm text-muted-foreground">{tr("Tell reviewers what the organization is and does.")}</p><div className="mt-7 grid gap-5"><Field label="Proposed organization name" htmlFor="proposedName" error={form.formState.errors.proposedName?.message}><Input id="proposedName" {...form.register("proposedName")} /></Field><Field label="Description" htmlFor="description" error={form.formState.errors.description?.message} hint="Up to 3,000 characters."><Textarea id="description" {...form.register("description")} /></Field><Field label="Registration number (optional)" htmlFor="registrationNumber" error={form.formState.errors.registrationNumber?.message}><Input id="registrationNumber" {...form.register("registrationNumber")} /></Field></div><div className="mt-8 flex justify-between"><Button variant="ghost" onClick={() => setStep(0)}><ArrowLeft className="size-4 rtl:rotate-180" /><T>Back</T></Button><Button onClick={() => void validateAndAdvance(["proposedName", "description", "registrationNumber"])}><T>Continue</T><ArrowRight className="size-4 rtl:rotate-180" /></Button></div></div>}
      {step === 2 && <form onSubmit={saveDetails}><h2 className="text-xl font-semibold"><T>Contact information</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>Use official contact details that a reviewer can verify.</T></p><div className="mt-7 grid gap-5 sm:grid-cols-2"><Field label="Official email" htmlFor="officialEmail" error={form.formState.errors.officialEmail?.message}><Input id="officialEmail" type="email" {...form.register("officialEmail")} /></Field><Field label="Phone" htmlFor="phone" error={form.formState.errors.phone?.message}><Input id="phone" {...form.register("phone")} /></Field><div className="sm:col-span-2"><Field label="Address" htmlFor="address" error={form.formState.errors.address?.message}><Input id="address" {...form.register("address")} /></Field></div><Field label="City" htmlFor="city" error={form.formState.errors.city?.message}><Input id="city" {...form.register("city")} /></Field><Field label="Website (optional)" htmlFor="website" error={form.formState.errors.website?.message}><Input id="website" placeholder="https://example.org" {...form.register("website")} /></Field></div><div className="mt-8 flex justify-between"><Button type="button" variant="ghost" onClick={() => setStep(1)}><ArrowLeft className="size-4" /><T>Back</T></Button><Button type="submit" disabled={saving}>{saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{saving ? "Saving…" : "Save and continue"}</Button></div></form>}
      {step === 3 && <div>
        <h2 className="text-xl font-semibold"><T>Branding and verification</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>The optional logo is separate from the legal documents used during review.</T></p>
        <section className="mt-7 rounded-lg border p-5"><div className="flex items-center gap-2"><Image className="size-5 text-primary" /><h3 className="font-semibold"><T>Organization logo</T></h3><Badge className="ms-1"><T>Optional</T></Badge></div><p className="mt-2 text-sm text-muted-foreground"><T>PNG, JPEG, or WEBP, up to 5 MB. It remains private during application review.</T></p>
          {logo.data ? <div className="mt-5 space-y-4"><LogoPreview applicationId={currentApplication!.id} updatedAt={logo.data.uploadedAt} /><div className="flex flex-wrap items-center gap-2"><span className="me-auto text-sm text-muted-foreground">{logo.data.originalFilename} · {(logo.data.sizeBytes / 1024).toFixed(0)} <T>KB</T></span><Button size="sm" variant="destructive" onClick={() => void removeLogo()}><Trash2 className="size-4" /><T>Remove</T></Button></div></div> : <div className="mt-5 grid aspect-video max-w-sm place-items-center rounded-lg border border-dashed bg-muted/20"><div className="text-center"><Image className="mx-auto size-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground"><T>No logo uploaded</T></p></div></div>}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"><div className="flex-1"><Field label={logo.data ? "Choose replacement logo" : "Choose logo"} htmlFor="logo"><Input id="logo" type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" onChange={(event) => setSelectedLogo(event.target.files?.[0] ?? null)} /></Field></div><Button disabled={!selectedLogo || uploadingLogo} onClick={() => void uploadLogo()}>{uploadingLogo ? <LoaderCircle className="size-4 animate-spin" /> : <FileUp className="size-4" />}{uploadingLogo ? "Saving…" : logo.data ? "Replace" : "Upload logo"}</Button></div>
        </section>
        <section className="mt-6 rounded-lg border p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold"><T>Verification documents</T></h3><p className="mt-1 text-sm text-muted-foreground"><T>Genuine PDF, PNG, or JPEG files, up to 10 MB each.</T></p></div><Badge>{documentCount} <T>of 3 uploaded</T></Badge></div>
          {documents.isPending && <Skeleton className="mt-5 h-20 w-full" />}
          {!!documents.data?.length && <ul className="mt-5 space-y-2">{documents.data.map((document) => <li className="flex flex-wrap items-center gap-3 rounded-lg border p-3" key={document.id}><FileCheck2 className="size-5 shrink-0 text-emerald-500" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{document.originalFilename}</p><p className="text-xs text-muted-foreground">{tr(readableType(document.documentType))} · {(document.sizeBytes / 1024).toFixed(0)} <T>KB</T></p></div><Button size="sm" variant="ghost" onClick={() => void downloadDocument(document.id, document.originalFilename)}><Download className="size-4" /><T>Download</T></Button><Button aria-label={`Remove ${document.originalFilename}`} size="icon" variant="ghost" onClick={() => void removeDocument(document)}><Trash2 className="size-4" /></Button></li>)}</ul>}
          {documentCount >= 3 ? <Alert className="mt-5"><AlertTitle><T>Maximum number reached</T></AlertTitle><AlertDescription><T>Remove an existing verification document before uploading another.</T></AlertDescription></Alert> : <div className="mt-5 grid gap-4 rounded-lg border border-dashed p-5 sm:grid-cols-[1fr_1.5fr_auto]"><Field label="Document type" htmlFor="documentType"><select className={selectClass} id="documentType" value={documentType} onChange={(event) => setDocumentType(event.target.value)}><option value="LEGAL_REGISTRATION"><T>Legal registration</T></option><option value="AFFILIATION_PROOF"><T>Affiliation proof</T></option><option value="AUTHORIZATION"><T>Representative authorization</T></option><option value="OTHER"><T>Additional supporting document</T></option></select></Field><Field label="Choose document" htmlFor="document"><Input id="document" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} /></Field><Button className="self-end" disabled={!selectedFile || uploading} onClick={() => void uploadDocument()}>{uploading ? <LoaderCircle className="size-4 animate-spin" /> : <FileUp className="size-4" />}{uploading ? "Uploading…" : "Upload"}</Button></div>}
        </section>
        <div className="mt-8 flex justify-between"><Button variant="ghost" onClick={() => setStep(2)}><ArrowLeft className="size-4" /><T>Back</T></Button><Button onClick={() => setStep(4)}><T>Review application</T><ArrowRight className="size-4" /></Button></div>
      </div>}
      {step === 4 && <div><h2 className="text-xl font-semibold"><T>Review and submit</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>Confirm your information before sending it to platform administrators.</T></p><dl className="mt-7 grid gap-5 rounded-lg border p-5 sm:grid-cols-2">{[["Organization type", readableType(values.organizationType ?? defaultValues.organizationType)], ["Proposed name", values.proposedName], ["Registration number", values.registrationNumber || "Not provided"], ["Official email", values.officialEmail], ["Phone", values.phone], ["City", values.city], ["Address", values.address], ["Website", values.website || "Not provided"]].map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{tr(label ?? "")}</dt><dd className="mt-1 font-medium">{value === "Not provided" ? tr(value ?? "") : value}</dd></div>)}<div className="sm:col-span-2"><dt className="text-sm text-muted-foreground"><T>Description</T></dt><dd className="mt-1 whitespace-pre-wrap font-medium">{values.description}</dd></div></dl><Alert className="mt-5"><Check className="mb-2 size-4 text-primary" /><AlertTitle><T>Ready for review?</T></AlertTitle><AlertDescription><T>Submission locks editing until a reviewer approves, rejects, or requests more information. The backend will verify that at least one document exists.</T></AlertDescription></Alert><div className="mt-8 flex justify-between"><Button variant="ghost" onClick={() => setStep(3)}><ArrowLeft className="size-4" /><T>Back</T></Button><Button disabled={!currentApplication || submitting} onClick={() => void submit()}>{submitting ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}{submitting ? "Submitting…" : "Submit for review"}</Button></div></div>}
    </section>
  </div>
}
