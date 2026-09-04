import type { HTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

export function Alert({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="alert" className={cn("rounded-md border bg-card px-4 py-3 text-sm", className)} {...props} />
}

export function AlertTitle({ children }: { children: ReactNode }) {
  return <p className="font-medium">{children}</p>
}

export function AlertDescription({ children }: { children: ReactNode }) {
  return <div className="mt-1 leading-6 text-muted-foreground">{children}</div>
}
