import { AlertCircle, CheckCircle2, LoaderCircle, Mail } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { AuthPanel } from "@/features/auth/components/auth-panel"
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form"
import { confirmEmail } from "@/features/auth/api/auth-api"
import { isApiError } from "@/lib/errors"

type VerificationState = "verifying" | "success" | "invalid" | "error"

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>(token ? "verifying" : "invalid")

  useEffect(() => {
    if (!token) return
    let active = true
    confirmEmail(token).then(() => { if (active) setState("success") }).catch((error: unknown) => {
      if (!active) return
      setState(isApiError(error) && (error.status === 400 || error.status === 404) ? "invalid" : "error")
    })
    return () => { active = false }
  }, [token])

  if (state === "verifying") {
    return <AuthPanel eyebrow="Email verification" title="Verifying your email…" description="Please keep this page open while we securely validate the single-use link.">
      <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground" role="status">
        <LoaderCircle className="size-5 animate-spin text-primary" />Contacting Competition Hub…
      </div>
    </AuthPanel>
  }
  if (state === "success") {
    return <AuthPanel eyebrow="Verification complete" title="Your email has been verified." description="Your account is ready. You can now sign in and continue to Competition Hub.">
      <CheckCircle2 className="mb-6 size-12 text-primary" />
      <Button asChild className="w-full"><Link to="/login">Continue to login</Link></Button>
    </AuthPanel>
  }
  return (
    <AuthPanel eyebrow="Email verification" title={state === "invalid" ? "Verification link is invalid or expired." : "We could not verify your email."}
      description={state === "invalid" ? "The link may have expired or already been used. Request a fresh verification email below." : "Check your connection and reload this page, or request another email."}>
      <div className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        {state === "invalid" ? <Mail className="mt-0.5 size-5 text-destructive" /> : <AlertCircle className="mt-0.5 size-5 text-destructive" />}
        <p className="text-sm leading-6">For security, verification tokens are never displayed or written to application logs.</p>
      </div>
      <ResendVerificationForm />
    </AuthPanel>
  )
}
