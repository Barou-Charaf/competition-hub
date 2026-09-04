import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"

export function Field({ label, htmlFor, error, children, hint }: {
  label: string; htmlFor: string; error?: string; children: ReactNode; hint?: string
}) {
  const descriptionId = `${htmlFor}-description`
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {(error || hint) && <p id={descriptionId} className={error ? "text-sm text-destructive" : "text-xs text-muted-foreground"}>{error ?? hint}</p>}
    </div>
  )
}
