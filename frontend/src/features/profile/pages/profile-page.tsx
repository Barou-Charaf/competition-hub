import { ProfilePhotoEditor } from "@/features/profile/components/profile-photo-editor"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, KeyRound, LoaderCircle, LockKeyhole, Mail, Save, ShieldCheck, UserRound } from "lucide-react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/features/auth/components/auth-provider"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { PasswordInput } from "@/features/auth/components/password-input"
import { useI18n } from "@/features/i18n/i18n-provider"
import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { changePassword, updateProfile } from "@/features/profile/api/profile-api"
import { passwordChangeSchema, profileSchema, type PasswordChangeValues, type ProfileValues } from "@/features/profile/schemas/profile-schema"
import { isApiError } from "@/lib/errors"

export function ProfilePage() {
  const { user, updateAuthenticatedUser, clearSession } = useAuth()
  const { tr } = useI18n()
  const navigate = useNavigate()
  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? "" },
  })
  const passwordForm = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  })

  const profileMutation = useMutation({
    mutationFn: (values: ProfileValues) => updateProfile(values.name.trim()),
    onSuccess: (updatedUser) => {
      updateAuthenticatedUser(updatedUser)
      profileForm.reset({ name: updatedUser.name })
      toast.success(tr("Profile updated."))
    },
  })
  const passwordMutation = useMutation({
    mutationFn: (values: PasswordChangeValues) => changePassword(values.currentPassword, values.newPassword),
    onSuccess: () => {
      passwordForm.reset()
      toast.success(tr("Password changed. Sign in again with your new password."))
      clearSession()
      navigate("/login", { replace: true })
    },
  })

  const saveProfile = profileForm.handleSubmit(async (values) => {
    try { await profileMutation.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, profileForm.setError) }
  })
  const savePassword = passwordForm.handleSubmit(async (values) => {
    try { await passwordMutation.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, passwordForm.setError) }
  })

  if (!user) return null

  return <div className="mx-auto max-w-4xl space-y-6">
    <header>
      <p className="text-sm font-medium text-primary"><T>Personal account</T></p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight"><T>Profile and security</T></h1>
      <p className="mt-2 max-w-2xl text-muted-foreground"><T>Manage the personal identity used across organizations, competitions, registrations, and staff assignments.</T></p>
    </header>

    <ProfilePhotoEditor />

    <section className="grid gap-4 rounded-xl border bg-card/60 p-6 sm:grid-cols-2 lg:grid-cols-4">
      <div className="sm:col-span-2"><p className="text-xs text-muted-foreground"><T>Account email</T></p><p className="mt-1 flex items-center gap-2 font-medium"><Mail className="size-4 text-primary" />{user.email}</p></div>
      <div><p className="text-xs text-muted-foreground"><T>Email status</T></p><Badge className="mt-1"><CheckCircle2 className="me-1 size-3.5" /><EnumText value={user.emailVerified ? "VERIFIED" : "UNVERIFIED"} /></Badge></div>
      <div><p className="text-xs text-muted-foreground"><T>Account status</T></p><Badge className="mt-1"><ShieldCheck className="me-1 size-3.5" /><EnumText value={user.enabled ? "ACTIVE" : "DISABLED"} /></Badge></div>
      <div className="sm:col-span-2"><p className="text-xs text-muted-foreground"><T>Member since</T></p><p className="mt-1 font-medium"><DateText value={user.createdAt} options={{ dateStyle: "long" }} /></p></div>
      <div className="sm:col-span-2"><p className="text-xs text-muted-foreground"><T>Platform access</T></p><p className="mt-1 font-medium">{user.platformRoles.length ? user.platformRoles.map((role) => <Badge className="me-2" key={role}><EnumText value={role} /></Badge>) : <T>Standard account</T>}</p></div>
    </section>

    <section className="rounded-xl border bg-card/60 p-6 sm:p-7">
      <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><UserRound className="size-5" /></span><div><h2 className="text-lg font-semibold"><T>Personal information</T></h2><p className="mt-1 text-sm text-muted-foreground"><T>Your name is visible to authorized organization and competition managers.</T></p></div></div>
      {profileMutation.isError && <Alert className="mt-5 border-destructive/40"><AlertTitle><T>Profile update failed</T></AlertTitle><AlertDescription>{isApiError(profileMutation.error) ? tr(profileMutation.error.message) : tr("The profile could not be updated.")}</AlertDescription></Alert>}
      <form className="mt-6 space-y-5" onSubmit={saveProfile} noValidate>
        <Field label="Full name" htmlFor="profile-name" error={profileForm.formState.errors.name?.message} hint="Use the name other members should recognize."><Input autoComplete="name" id="profile-name" {...profileForm.register("name")} /></Field>
        <div className="flex justify-end border-t pt-5"><Button disabled={profileMutation.isPending || !profileForm.formState.isDirty} type="submit">{profileMutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{profileMutation.isPending ? "Saving…" : "Save changes"}</Button></div>
      </form>
    </section>

    <section className="rounded-xl border bg-card/60 p-6 sm:p-7">
      <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><KeyRound className="size-5" /></span><div><h2 className="text-lg font-semibold"><T>Change password</T></h2><p className="mt-1 text-sm text-muted-foreground"><T>For your security, changing the password signs out every active session.</T></p></div></div>
      {passwordMutation.isError && <Alert className="mt-5 border-destructive/40"><AlertTitle><T>Password change failed</T></AlertTitle><AlertDescription>{isApiError(passwordMutation.error) ? tr(passwordMutation.error.message) : tr("The password could not be changed.")}</AlertDescription></Alert>}
      <form className="mt-6 grid gap-5 sm:grid-cols-2" onSubmit={savePassword} noValidate>
        <div className="sm:col-span-2"><Field label="Current password" htmlFor="current-password" error={passwordForm.formState.errors.currentPassword?.message}><PasswordInput autoComplete="current-password" id="current-password" {...passwordForm.register("currentPassword")} /></Field></div>
        <Field label="New password" htmlFor="new-password" error={passwordForm.formState.errors.newPassword?.message} hint="Use between 12 and 72 characters."><PasswordInput autoComplete="new-password" id="new-password" {...passwordForm.register("newPassword")} /></Field>
        <Field label="Confirm new password" htmlFor="confirm-new-password" error={passwordForm.formState.errors.confirmPassword?.message}><PasswordInput autoComplete="new-password" id="confirm-new-password" {...passwordForm.register("confirmPassword")} /></Field>
        <div className="flex justify-end border-t pt-5 sm:col-span-2"><Button disabled={passwordMutation.isPending} type="submit"><LockKeyhole className="size-4" />{passwordMutation.isPending ? "Changing password…" : "Change password"}</Button></div>
      </form>
    </section>
  </div>
}
