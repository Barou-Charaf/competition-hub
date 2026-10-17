import { AlertCircle, CheckCircle2, LoaderCircle, Mail } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { AuthPanel } from "@/features/auth/components/auth-panel"
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form"
import { confirmEmail } from "@/features/auth/api/auth-api"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

type VerificationState = "verifying" | "success" | "invalid" | "error"

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>(token ? "verifying" : "invalid")
  const { t } = useI18n()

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
    return <AuthPanel eyebrow={t("auth.verification")} title={t("auth.verifying")} description={t("auth.verifyingDescription")}>
      <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground" role="status">
        <LoaderCircle className="size-5 animate-spin text-primary" />{t("auth.contacting")}
      </div>
    </AuthPanel>
  }
  if (state === "success") {
    return <AuthPanel eyebrow={t("auth.verificationComplete")} title={t("auth.verified")} description={t("auth.verifiedDescription")}>
      <CheckCircle2 className="mb-6 size-12 text-primary" />
      <Button asChild className="w-full"><Link to="/login">{t("auth.continueLogin")}</Link></Button>
    </AuthPanel>
  }
  return (
    <AuthPanel eyebrow={t("auth.verification")} title={state === "invalid" ? t("auth.invalidLink") : t("auth.verifyFailed")}
      description={state === "invalid" ? t("auth.invalidDescription") : t("auth.verifyFailedDescription")}>
      <div className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        {state === "invalid" ? <Mail className="mt-0.5 size-5 text-destructive" /> : <AlertCircle className="mt-0.5 size-5 text-destructive" />}
        <p className="text-sm leading-6">{t("auth.tokenSecurity")}</p>
      </div>
      <ResendVerificationForm />
    </AuthPanel>
  )
}
