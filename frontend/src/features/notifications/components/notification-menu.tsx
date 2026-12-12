import { T } from "@/features/i18n/translated-text"
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Bell, BellOff, CheckCheck, ChevronRight, CircleAlert, LoaderCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { queryClient } from "@/app/query-client"
import { Button } from "@/components/ui/button"
import { getUnreadNotificationCount, listNotifications, markAllNotificationsRead, markNotificationRead } from "@/features/notifications/api/notifications-api"
import { notificationDestination, notificationIconTone, notificationTime } from "@/features/notifications/lib/notification-utils"
import type { Notification } from "@/features/notifications/types/notification"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useI18n } from "@/features/i18n/i18n-provider"

async function refreshNotifications() {
  await queryClient.invalidateQueries({ queryKey: ["notifications"] })
}

export function NotificationMenu() {
  const navigate = useNavigate()
  const count = useQuery({ queryKey: ["notifications", "unread-count"], queryFn: getUnreadNotificationCount, refetchInterval: 30_000 })
  const recent = useQuery({ queryKey: ["notifications", "recent"], queryFn: () => listNotifications(0, 5), refetchInterval: 30_000 })
  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refreshNotifications, onError: () => toast.error(tr("The notification could not be marked as read.")) })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refreshNotifications, onError: () => toast.error(tr("Notifications could not be updated.")) })
  const unreadCount = count.data?.unreadCount ?? 0
  const { tr } = useI18n()

  async function open(notification: Notification) {
    try {
      if (!notification.read) await markOne.mutateAsync(notification.id)
    } catch {
      return
    }
    const destination = notificationDestination(notification)
    if (destination) navigate(destination)
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button aria-label={unreadCount ? `View notifications, ${unreadCount} unread` : "View notifications"} className="relative" size="icon" variant="ghost">
          <Bell aria-hidden="true" className="size-4" />
          {unreadCount > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[0.625rem] font-bold leading-4 text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className="z-50 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div><p className="font-semibold">{tr("Notifications")}</p><p className="text-xs text-muted-foreground">{unreadCount ? tr("{{count}} unread", { count: unreadCount }) : tr("You are all caught up")}</p></div>
            {unreadCount > 0 && <Button disabled={markAll.isPending} size="sm" variant="ghost" onClick={() => markAll.mutate()}>{markAll.isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <CheckCheck className="size-3.5" />}<T>Read all</T></Button>}
          </div>
          <div className="max-h-96 overflow-y-auto p-1.5">
            {(recent.isPending || count.isPending) && <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground" role="status"><LoaderCircle className="size-4 animate-spin" />{tr("Loading notifications…")}</div>}
            {(recent.isError || count.isError) && <div className="flex items-start gap-2 p-4 text-sm text-destructive"><CircleAlert className="mt-0.5 size-4 shrink-0" />{tr("Notifications could not be loaded.")}</div>}
            {recent.data?.content.map((notification) => (
              <DropdownMenu.Item key={notification.id} onSelect={() => void open(notification)} className={cn("flex cursor-default items-start gap-3 rounded-lg px-3 py-3 outline-none focus:bg-accent", !notification.read && "bg-primary/[0.06]") }>
                <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", notificationIconTone(notification.type))}><Bell className="size-4" /></span>
                <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="truncate text-sm font-medium">{notification.title}</span>{!notification.read && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}</span><span className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{notification.message}</span><span className="mt-1 block text-[0.6875rem] text-muted-foreground">{notificationTime(notification.createdAt)}</span></span>
                {notificationDestination(notification) && <ChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />}
              </DropdownMenu.Item>
            ))}
            {recent.data?.content.length === 0 && <div className="p-8 text-center"><BellOff className="mx-auto size-7 text-muted-foreground" /><p className="mt-2 text-sm font-medium">{tr("No notifications yet")}</p></div>}
          </div>
          <DropdownMenu.Item onSelect={() => navigate("/notifications")} className="flex cursor-default items-center justify-center border-t px-4 py-3 text-sm font-medium text-primary outline-none focus:bg-accent">{tr("View all notifications")}</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
