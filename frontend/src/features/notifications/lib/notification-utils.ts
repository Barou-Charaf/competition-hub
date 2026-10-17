import type { Notification } from "@/features/notifications/types/notification"
import type { Locale } from "@/features/i18n/i18n-provider"

export function notificationDestination(notification: Notification) {
  if (!notification.relatedEntityId) return null
  if (notification.relatedEntityType === "ORGANIZATION") return `/organizations/${notification.relatedEntityId}`
  if (notification.relatedEntityType === "ORGANIZATION_APPLICATION") return `/applications/${notification.relatedEntityId}`
  return null
}

export function notificationTime(value: string, locale: Locale = "en") {
  const milliseconds = new Date(value).getTime() - Date.now()
  const minutes = Math.round(milliseconds / 60_000)
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour")
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 7) return formatter.format(days, "day")
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value))
}

export function notificationIconTone(type: string) {
  if (type.includes("APPROVED") || type.includes("ACCEPTED")) return "text-emerald-500 bg-emerald-500/10"
  if (type.includes("REJECTED")) return "text-destructive bg-destructive/10"
  if (type.includes("INFORMATION")) return "text-amber-500 bg-amber-500/10"
  return "text-primary bg-primary/10"
}
