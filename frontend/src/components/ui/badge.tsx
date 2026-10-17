import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const { tr } = useI18n()
  return <span className={cn("inline-flex items-center rounded-full border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground", className)} {...props}>{typeof props.children === "string" ? tr(props.children) : props.children}</span>
}
