import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export function ShinyText({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("shiny-text", className)} {...props}>{children}</span>
}
