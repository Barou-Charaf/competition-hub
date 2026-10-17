import { T } from "@/features/i18n/translated-text"
import { LoaderCircle } from "lucide-react"
import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export function PlatformActionDialog({ open, onOpenChange, title, description, confirmLabel, destructive, requireReason = true, pending, onConfirm, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  requireReason?: boolean
  pending: boolean
  onConfirm: (reason: string) => void
  children?: ReactNode
}) {
  const [reason, setReason] = useState("")
  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setReason("")
    onOpenChange(nextOpen)
  }
  return <Dialog open={open} onOpenChange={handleOpenChange}><DialogContent><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>{children}{requireReason && <div className="mt-5"><Field label="Reason or message" htmlFor="platform-action-reason" hint="Required. Maximum 1,000 characters."><Textarea id="platform-action-reason" maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></Field></div>}<DialogFooter><DialogClose asChild><Button variant="outline" disabled={pending}><T>Cancel</T></Button></DialogClose><Button variant={destructive ? "destructive" : "default"} disabled={pending || (requireReason && !reason.trim())} onClick={() => onConfirm(reason.trim())}>{pending && <LoaderCircle className="size-4 animate-spin" />}{pending ? "Working…" : confirmLabel}</Button></DialogFooter></DialogContent></Dialog>
}
