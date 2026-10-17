import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, LoaderCircle } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { registerAccount, type RegistrationResponse } from "@/features/auth/api/auth-api"
import { AuthPanel } from "@/features/auth/components/auth-panel"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { PasswordInput } from "@/features/auth/components/password-input"
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form"
import { registrationSchema, type RegistrationFormValues } from "@/features/auth/schemas/auth-schemas"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

export function RegisterPage({ organizationIntent = false }: { organizationIntent?: boolean }) {
  const [searchParams] = useSearchParams()
  const requestedReturnTo = searchParams.get("returnTo")
  const returnTo = requestedReturnTo?.startsWith("/") && !requestedReturnTo.startsWith("//") ? requestedReturnTo : null
  const loginDestination = returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"
  const [registered, setRegistered] = useState<{ result: RegistrationResponse; email: string } | null>(null)
  const form = useForm<RegistrationFormValues>({ resolver: zodResolver(registrationSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" } })
  const mutation = useMutation({ mutationFn: registerAccount })
  const { t } = useI18n()

  async function submit(values: RegistrationFormValues) {
    try {
      const result = await mutation.mutateAsync({ name: values.name, email: values.email, password: values.password })
      if (organizationIntent) localStorage.setItem("competition-hub-post-auth-intent", "organization-application")
      setRegistered({ result, email: values.email })
    } catch (error) { mapServerFieldErrors(error, form.setError) }
  }

  if (registered) {
    return (
      <AuthPanel eyebrow={t("auth.accountCreated")} title={t("auth.checkEmail")}
        description={t("auth.sentVerification", { email: registered.result.maskedEmail })}
        footer={<Link className="font-medium text-primary hover:underline" to={loginDestination}>{t("auth.continueSignIn")}</Link>}>
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="text-sm leading-6">{t("auth.singleUse")}</p>
        </div>
        <ResendVerificationForm defaultEmail={registered.email} />
      </AuthPanel>
    )
  }

  const title = organizationIntent ? t("auth.organizationAccount") : t("auth.personalAccount")
  return (
    <AuthPanel eyebrow={organizationIntent ? t("auth.organizationRegistration") : t("auth.individualRegistration")} title={title}
      description={organizationIntent ? t("auth.organizationAccountDescription") : t("auth.personalDescription")}
      footer={<>{t("auth.alreadyRegistered")} <Link className="font-medium text-primary hover:underline" to={loginDestination}>{t("nav.signIn")}</Link></>}>
      <form className="space-y-5" onSubmit={form.handleSubmit(submit)} noValidate>
        <Field label={t("auth.fullName")} htmlFor="name" error={form.formState.errors.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={!!form.formState.errors.name} {...form.register("name")} />
        </Field>
        <Field label={t("auth.email")} htmlFor="email" error={form.formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!form.formState.errors.email} {...form.register("email")} />
        </Field>
        <Field label={t("auth.password")} htmlFor="password" error={form.formState.errors.password?.message} hint={t("auth.passwordHint")}>
          <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!form.formState.errors.password} {...form.register("password")} />
        </Field>
        <Field label={t("auth.confirmPassword")} htmlFor="confirmPassword" error={form.formState.errors.confirmPassword?.message}>
          <PasswordInput id="confirmPassword" autoComplete="new-password" aria-invalid={!!form.formState.errors.confirmPassword} {...form.register("confirmPassword")} />
        </Field>
        {mutation.isError && (!isApiError(mutation.error) || mutation.error.details.length === 0) && (
          <Alert className="border-destructive/35 bg-destructive/5"><AlertTitle>{t("auth.registrationFailed")}</AlertTitle>
            <AlertDescription>{isApiError(mutation.error) ? mutation.error.message : t("common.unavailable")}</AlertDescription></Alert>
        )}
        <Button className="w-full" disabled={mutation.isPending} type="submit">
          {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />}{mutation.isPending ? t("auth.creatingAccount") : t("auth.createAccount")}
        </Button>
      </form>
    </AuthPanel>
  )
}
