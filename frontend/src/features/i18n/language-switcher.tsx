import { Languages } from "lucide-react"
import { useI18n, type Locale } from "@/features/i18n/i18n-provider"

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n()
  return (
    <label className="relative inline-flex items-center text-muted-foreground">
      <Languages aria-hidden="true" className="pointer-events-none absolute start-2 size-4" />
      <span className="sr-only">{t("language.label")}</span>
      <select aria-label={t("language.label")} className="h-9 cursor-pointer appearance-none rounded-md border bg-background py-1 pe-2 ps-8 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
        <option value="en">{compact ? "EN" : t("language.english")}</option>
        <option value="fr">{compact ? "FR" : t("language.french")}</option>
        <option value="ar">{compact ? "AR" : t("language.arabic")}</option>
      </select>
    </label>
  )
}
