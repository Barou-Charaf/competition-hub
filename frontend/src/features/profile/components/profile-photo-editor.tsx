import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Camera, LoaderCircle, Trash2 } from "lucide-react"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/features/auth/components/auth-provider"
import { useI18n } from "@/features/i18n/i18n-provider"
import { removeProfilePhoto, uploadProfilePhoto } from "@/features/profile/api/profile-api"
import { PhotoImage, ProfileAvatar } from "@/features/profile/components/profile-avatar"
import { isApiError } from "@/lib/errors"

export function ProfilePhotoEditor() {
  const { user, updateAuthenticatedUser } = useAuth()
  const { tr } = useI18n()
  const queries = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: (action: "save" | "remove") => action === "remove" ? removeProfilePhoto() : uploadProfilePhoto(file!),
    onSuccess: (updated) => {
      updateAuthenticatedUser(updated)
      queries.removeQueries({ queryKey: ["profile-photo", updated.id] })
      setFile(null); setError(null)
      if (input.current) input.current.value = ""
      toast.success(tr("Profile photo updated."))
    },
    onError: (reason) => setError(tr(isApiError(reason) ? reason.message : "Your photo could not be saved. Please try again.")),
  })
  function selectPhoto(selected: File | null) {
    setError(null)
    if (selected && (!['image/png', 'image/jpeg'].includes(selected.type) || selected.size === 0 || selected.size > 5 * 1024 * 1024)) {
      setFile(null); setError(tr("Choose a PNG or JPEG photo up to 5 MB."))
      if (input.current) input.current.value = ""
      return
    }
    setFile(selected)
  }
  return <section className="rounded-xl border bg-card/60 p-6 sm:p-7" aria-labelledby="profile-photo-title">
    <h2 id="profile-photo-title" className="text-lg font-semibold">{tr("Profile photo")}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{tr("Make your workspace feel like you. Change your photo whenever you like.")}</p>
    <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
      {file ? <span className="block size-24 shrink-0 overflow-hidden rounded-full"><PhotoImage blob={file} alt={tr("New profile photo preview")} onError={() => { setFile(null); setError(tr("This image could not be opened. Choose another photo.")) }} /></span> : <ProfileAvatar user={user} className="size-24 text-3xl" />}
      <div className="min-w-0 flex-1 space-y-3"><Field label="Choose profile photo" htmlFor="profile-photo" hint="PNG or JPEG, up to 5 MB and 4096 × 4096 pixels."><Input ref={input} id="profile-photo" type="file" accept="image/png,image/jpeg" disabled={mutation.isPending} onChange={(event) => selectPhoto(event.target.files?.[0] ?? null)} /></Field>
        <div className="flex flex-wrap gap-2"><Button type="button" disabled={!file || mutation.isPending} onClick={() => mutation.mutate("save")}>{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}{tr("Save photo")}</Button>{user?.hasProfilePhoto && <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate("remove")}><Trash2 className="size-4" />{tr("Remove photo")}</Button>}</div>
      </div>
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
  </section>
}
