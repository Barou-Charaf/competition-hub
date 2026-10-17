import type { HTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

export function Alert({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="alert" className={cn("rounded-md border bg-card px-4 py-3 text-sm", className)} {...props} />
}

export function AlertTitle({ children }: { children: ReactNode }) {
  const { tr } = useI18n()
  return <p className="font-medium">{typeof children === "string" ? tr(children) : children}</p>
}

export function AlertDescription({ children }: { children: ReactNode }) {
  const { tr } = useI18n()
  return <div className="mt-1 leading-6 text-muted-foreground">{typeof children === "string" ? tr(children) : children}</div>
}
