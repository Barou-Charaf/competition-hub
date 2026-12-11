import { useState } from "react"
import { Trophy } from "lucide-react"
import { sportImage } from "@/features/sports/lib/sport-images"

export function SportImage({ sport, src, alt = "", className = "", eager = false }: {
  sport?: string | null; src?: string | null; alt?: string; className?: string; eager?: boolean
}) {
  const [failed, setFailed] = useState<string[]>([])
  const local = sportImage(sport)
  const remote = src?.startsWith("https://") ? src : null
  const selected = [remote, local?.src].find((url): url is string => Boolean(url && !failed.includes(url)))
  return <div className={`sport-image ${className}`}>
    {selected ? <img src={selected} alt={selected === remote ? alt : ""} loading={eager ? "eager" : "lazy"} decoding="async" width="960" height="640" referrerPolicy="no-referrer" style={{ objectPosition: local?.position }} onError={() => setFailed((previous) => [...previous, selected])} />
      : <div className="sport-image-placeholder" aria-hidden="true"><Trophy /><span>{sport?.replaceAll("_", " ")}</span></div>}
  </div>
}
