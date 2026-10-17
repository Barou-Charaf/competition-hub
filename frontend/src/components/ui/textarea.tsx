import { forwardRef, type TextareaHTMLAttributes } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, placeholder, "aria-label": ariaLabel, ...props }, ref) {
  const { tr } = useI18n()
  return <textarea ref={ref} placeholder={typeof placeholder === "string" ? tr(placeholder) : placeholder} aria-label={typeof ariaLabel === "string" ? tr(ariaLabel) : ariaLabel} className={cn("flex min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />
})
