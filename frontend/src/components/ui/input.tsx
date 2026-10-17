import { forwardRef, type InputHTMLAttributes } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type = "text", placeholder, "aria-label": ariaLabel, ...props }, ref) {
    const { tr } = useI18n()
    return <input ref={ref} type={type} placeholder={typeof placeholder === "string" ? tr(placeholder) : placeholder} aria-label={typeof ariaLabel === "string" ? tr(ariaLabel) : ariaLabel} className={cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />
  },
)
