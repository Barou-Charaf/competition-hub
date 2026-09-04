import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { LoaderCircle } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { login } from "@/features/auth/api/auth-api"
import { AuthPanel } from "@/features/auth/components/auth-panel"
import { useAuth } from "@/features/auth/components/auth-provider"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { PasswordInput } from "@/features/auth/components/password-input"
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form"
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/auth-schemas"
import { isApiError } from "@/lib/errors"

function safeDestination(candidate: unknown) {
  return typeof candidate === "string" && candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : null
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { establishSession, bootstrapError } = useAuth()
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const form = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } })
  const mutation = useMutation({ mutationFn: login })

  async function submit(values: LoginFormValues) {
    setUnverifiedEmail(null)
    try {
      const authentication = await mutation.mutateAsync(values)
      establishSession(authentication)
      const state = location.state as { from?: string } | null
      const destination = safeDestination(state?.from) ?? safeDestination(searchParams.get("returnTo")) ?? "/dashboard"
      navigate(destination, { replace: true })
    } catch (error) {
      if (isApiError(error) && error.code === "EMAIL_NOT_VERIFIED") setUnverifiedEmail(values.email)
      mapServerFieldErrors(error, form.setError)
    }
  }

  return (
    <AuthPanel eyebrow="Welcome back" title="Sign in to Competition Hub"
      description="Your refresh session stays in a protected browser cookie; the access token remains in memory."
      footer={<>New here? <Link className="font-medium text-primary hover:underline" to="/register">Create an account</Link></>}>
      <form className="space-y-5" onSubmit={form.handleSubmit(submit)} noValidate>
        <Field label="Email address" htmlFor="login-email" error={form.formState.errors.email?.message}>
          <Input id="login-email" type="email" autoComplete="email" aria-invalid={!!form.formState.errors.email} {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={form.formState.errors.password?.message}>
          <PasswordInput id="login-password" autoComplete="current-password" aria-invalid={!!form.formState.errors.password} {...form.register("password")} />
        </Field>
        {bootstrapError && <Alert><AlertTitle>Backend unavailable</AlertTitle><AlertDescription>{bootstrapError} You can retry by submitting this form.</AlertDescription></Alert>}
        {mutation.isError && (
          <Alert className="border-destructive/35 bg-destructive/5">
            <AlertTitle>{unverifiedEmail ? "Email verification required" : "Sign-in failed"}</AlertTitle>
            <AlertDescription>{isApiError(mutation.error) ? mutation.error.message : "The backend could not be reached. Please try again."}</AlertDescription>
          </Alert>
        )}
        {unverifiedEmail && <div className="rounded-lg border bg-muted/30 p-4"><ResendVerificationForm defaultEmail={unverifiedEmail} /></div>}
        <Button className="w-full" disabled={mutation.isPending} type="submit">
          {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />}{mutation.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthPanel>
  )
}
