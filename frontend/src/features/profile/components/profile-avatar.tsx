import { useQuery } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import type { AuthUser } from "@/features/auth/types/auth"
import { getProfilePhoto } from "@/features/profile/api/profile-api"
import { cn } from "@/lib/utils"

export function PhotoImage({ blob, alt, onError }: { blob: Blob; alt: string; onError?: () => void }) {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(blob)
    const element = image.current
    if (element) element.src = url
    return () => { element?.removeAttribute("src"); URL.revokeObjectURL(url) }
  }, [blob])
  return <img ref={image} alt={alt} onError={onError} className="size-full object-cover" />
}

export function ProfileAvatar({ user, className }: { user: AuthUser | null; className?: string }) {
  const [failed, setFailed] = useState<Blob | null>(null)
  const photo = useQuery({ queryKey: ["profile-photo", user?.id, user?.updatedAt], queryFn: getProfilePhoto, enabled: !!user?.hasProfilePhoto, staleTime: Infinity, gcTime: 0, retry: false })
  const initials = user?.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?"
  return <span className={cn("grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-sm font-semibold text-primary", className)}>
    {user?.hasProfilePhoto && photo.data && failed !== photo.data ? <PhotoImage blob={photo.data} alt={user.name} onError={() => setFailed(photo.data ?? null)} /> : <span aria-hidden="true">{initials}</span>}
  </span>
}
