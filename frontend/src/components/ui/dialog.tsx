import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

/* eslint-disable react-refresh/only-export-components -- Radix-compatible UI modules export related primitives together */

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger

export function DialogContent({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Content> & { children: ReactNode }) {
  const { tr } = useI18n()
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" /><DialogPrimitive.Content className={cn("fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-6 text-popover-foreground shadow-2xl outline-none", className)} {...props}>{children}<DialogPrimitive.Close aria-label={tr("Close dialog")} className="absolute end-4 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="size-4" /></DialogPrimitive.Close></DialogPrimitive.Content></DialogPrimitive.Portal>
}

export function DialogHeader({ children }: { children: ReactNode }) { return <div className="space-y-2 pe-7">{children}</div> }
export function DialogTitle({ children, ...props }: ComponentProps<typeof DialogPrimitive.Title>) { const { tr } = useI18n(); return <DialogPrimitive.Title className="text-lg font-semibold" {...props}>{typeof children === "string" ? tr(children) : children}</DialogPrimitive.Title> }
export function DialogDescription({ children, ...props }: ComponentProps<typeof DialogPrimitive.Description>) { const { tr } = useI18n(); return <DialogPrimitive.Description className="text-sm leading-6 text-muted-foreground" {...props}>{typeof children === "string" ? tr(children) : children}</DialogPrimitive.Description> }
export function DialogFooter({ children }: { children: ReactNode }) { return <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{children}</div> }
export const DialogClose = DialogPrimitive.Close
