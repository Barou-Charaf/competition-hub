import { useI18n } from "@/features/i18n/i18n-provider"

export function T({ children, values }: { children: string; values?: Record<string, string | number> }) {
  const { tr } = useI18n()
  const text = tr(children, values)
  const leadingSpace = /^[.,;:!?)]/.test(text) ? "" : " "
  return <>{leadingSpace}{text}{" "}</>
}

export function EnumText({ value, stripPrefix }: { value: string; stripPrefix?: string }) {
  const { tr } = useI18n()
  const normalized = stripPrefix ? value.replace(stripPrefix, "") : value
  const label = normalized
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
  return <>{tr(label)}</>
}

export function DateText({ value, options }: { value: Date | string | number; options?: Intl.DateTimeFormatOptions }) {
  const { formatDate } = useI18n()
  return <>{formatDate(value, options)}</>
}
