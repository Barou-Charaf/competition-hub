import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

/* eslint-disable react-refresh/only-export-components -- shadcn-style compound primitive exports */
export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close
export const SheetTitle = Dialog.Title

export function SheetContent({ className, children, ...props }: ComponentProps<typeof Dialog.Content>) {
  const { tr } = useI18n()
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in" />
      <Dialog.Content className={cn("fixed inset-y-0 left-0 z-50 w-[min(88vw,20rem)] border-r bg-background p-5 shadow-xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in", className)} {...props}>
        {children}
        <Dialog.Close aria-label={tr("Close navigation")} className="absolute end-4 top-4 rounded-md p-2 text-muted-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <X aria-hidden="true" className="size-4" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
