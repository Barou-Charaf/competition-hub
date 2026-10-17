import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { useI18n } from "@/features/i18n/i18n-provider"

export function Field({ label, htmlFor, error, children, hint }: {
  label: string; htmlFor: string; error?: string; children: ReactNode; hint?: string
}) {
  const { tr } = useI18n()
  const descriptionId = `${htmlFor}-description`
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{tr(label)}</Label>
      {children}
      {(error || hint) && <p id={descriptionId} className={error ? "text-sm text-destructive" : "text-xs text-muted-foreground"}>{tr(error ?? hint ?? "")}</p>}
    </div>
  )
}
