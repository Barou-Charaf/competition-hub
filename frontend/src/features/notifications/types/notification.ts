export interface Notification {
  id: string
  type: string
  title: string
  message: string
  read: boolean
  relatedEntityType: string | null
  relatedEntityId: string | null
  createdAt: string
  readAt: string | null
}

export interface UnreadNotificationCount {
  unreadCount: number
}
