import credits from "../../../../public/images/sports/credits.json"
import { useI18n } from "@/features/i18n/i18n-provider"

export function PhotoCredits() {
  const { tr } = useI18n()
  return <details className="sports-photo-credits"><summary>{tr("Photo credits")}</summary>
    <p>{tr("Sports photography is illustrative and does not imply an affiliation with the people or events shown.")}</p>
    <ul>{credits.map((credit) => <li key={credit.file}><a href={credit.source} target="_blank" rel="noopener noreferrer">{credit.title}</a> — {credit.creator} · <a href={credit.licenseUrl || credit.source} target="_blank" rel="noopener noreferrer">{credit.license}</a>. {tr("Resized, converted to WebP, and cropped for display.")}</li>)}</ul>
  </details>
}
