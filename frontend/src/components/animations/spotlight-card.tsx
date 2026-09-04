import { useRef, type MouseEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  function moveSpotlight(event: MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || !ref.current) return
    ref.current.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`)
    ref.current.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`)
  }
  return <div ref={ref} onMouseMove={moveSpotlight} className={cn("spotlight-card", className)}>{children}</div>
}
