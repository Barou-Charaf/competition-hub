import type { Notification, UnreadNotificationCount } from "@/features/notifications/types/notification"
import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"

export function listNotifications(page = 0, size = 20, unreadOnly = false) {
  return apiRequest<ApiPage<Notification>>(`/api/me/notifications?page=${page}&size=${size}&unreadOnly=${unreadOnly}`)
}

export function getUnreadNotificationCount() {
  return apiRequest<UnreadNotificationCount>("/api/me/notifications/unread-count")
}

export function markNotificationRead(id: string) {
  return apiRequest<Notification>(`/api/me/notifications/${id}/read`, { method: "PATCH" })
}

export function markAllNotificationsRead() {
  return apiRequest<void>("/api/me/notifications/read-all", { method: "POST" })
}
