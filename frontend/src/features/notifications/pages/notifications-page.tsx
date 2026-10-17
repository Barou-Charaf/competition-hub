import { T } from "@/features/i18n/translated-text"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Bell, BellOff, Check, CheckCheck, ChevronLeft, ChevronRight, CircleAlert, ExternalLink, LoaderCircle, RefreshCw } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { queryClient } from "@/app/query-client"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getUnreadNotificationCount, listNotifications, markAllNotificationsRead, markNotificationRead } from "@/features/notifications/api/notifications-api"
import { notificationDestination, notificationIconTone, notificationTime } from "@/features/notifications/lib/notification-utils"
import type { Notification } from "@/features/notifications/types/notification"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useI18n } from "@/features/i18n/i18n-provider"

const pageSize = 10

async function refreshNotifications() {
  await queryClient.invalidateQueries({ queryKey: ["notifications"] })
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const { tr, locale, formatDate } = useI18n()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [page, setPage] = useState(0)
  const notifications = useQuery({ queryKey: ["notifications", "list", page, unreadOnly], queryFn: () => listNotifications(page, pageSize, unreadOnly) })
  const unreadCount = useQuery({ queryKey: ["notifications", "unread-count"], queryFn: getUnreadNotificationCount })
  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refreshNotifications, onError: () => toast.error(tr("The notification could not be marked as read.")) })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: async () => { await refreshNotifications(); toast.success(tr("All notifications marked as read.")) }, onError: () => toast.error(tr("Notifications could not be updated.")) })

  function changeFilter(next: boolean) { setUnreadOnly(next); setPage(0) }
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
    <section>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><div className="flex items-center gap-2 text-sm font-medium text-primary"><Bell className="size-4" />{tr("Personal inbox")}</div><h1 className="mt-2 text-3xl font-semibold tracking-tight">{tr("Notifications")}</h1><p className="mt-2 text-sm text-muted-foreground">{tr("Application decisions, information requests, invitations, and organization updates.")}</p></div>
        <Button disabled={!unreadCount.data?.unreadCount || markAll.isPending} variant="outline" onClick={() => markAll.mutate()}>{markAll.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCheck className="size-4" />}<T>Mark all as read</T></Button>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-card/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div className="flex rounded-lg bg-muted p-1" aria-label={tr("Notification filters")}>
            <Button size="sm" variant={!unreadOnly ? "default" : "ghost"} onClick={() => changeFilter(false)}><T>All</T></Button>
            <Button size="sm" variant={unreadOnly ? "default" : "ghost"} onClick={() => changeFilter(true)}><T>Unread</T>{typeof unreadCount.data?.unreadCount === "number" && <Badge className="ms-1 border-0 bg-background/70 py-0">{unreadCount.data.unreadCount}</Badge>}</Button>
          </div>
          <Button aria-label="Refresh notifications" disabled={notifications.isFetching} size="icon" variant="ghost" onClick={() => notifications.refetch()}><RefreshCw className={cn("size-4", notifications.isFetching && "animate-spin")} /></Button>
        </div>

        {(notifications.isError || unreadCount.isError) && <Alert className="m-5 border-destructive/35 bg-destructive/5"><CircleAlert className="size-4 text-destructive" /><AlertTitle><T>Notifications unavailable</T></AlertTitle><AlertDescription><T>We could not load your notifications. Check the backend connection and try again.</T></AlertDescription></Alert>}
        {notifications.isPending ? <div className="space-y-3 p-5">{Array.from({ length: 4 }, (_, index) => <Skeleton className="h-28" key={index} />)}</div> : notifications.data?.content.length ? (
          <div className="divide-y">
            {notifications.data.content.map((notification) => {
              const destination = notificationDestination(notification)
              return <article className={cn("flex items-start gap-4 p-5 transition-colors", !notification.read && "bg-primary/[0.045]")} key={notification.id}>
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", notificationIconTone(notification.type))}><Bell className="size-5" /></span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{notification.title}</h2>{!notification.read && <Badge className="border-primary/20 bg-primary/10 text-primary"><T>Unread</T></Badge>}</div><p className="mt-1 text-sm leading-6 text-muted-foreground">{notification.message}</p><time className="mt-2 block text-xs text-muted-foreground" dateTime={notification.createdAt} title={formatDate(notification.createdAt, { dateStyle: "medium", timeStyle: "short" })}>{notificationTime(notification.createdAt, locale)}</time></div>
                <div className="flex shrink-0 gap-1">{!notification.read && <Button aria-label={`Mark ${notification.title} as read`} disabled={markOne.isPending} size="icon" variant="ghost" onClick={() => markOne.mutate(notification.id)}><Check className="size-4" /></Button>}{destination && <Button aria-label={`Open ${notification.title}`} size="icon" variant="ghost" onClick={() => void open(notification)}><ExternalLink className="size-4" /></Button>}</div>
              </article>
            })}
          </div>
        ) : !notifications.isError && <div className="p-14 text-center"><BellOff className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 font-semibold">{tr(unreadOnly ? "No unread notifications" : "No notifications yet")}</h2><p className="mt-1 text-sm text-muted-foreground">{tr(unreadOnly ? "You are all caught up." : "Important activity will appear here.")}</p></div>}

        {notifications.data && notifications.data.totalPages > 1 && <div className="flex items-center justify-between border-t px-5 py-4"><p className="text-sm text-muted-foreground">{tr("Page {{page}} of {{total}}", { page: notifications.data.number + 1, total: notifications.data.totalPages })}</p><div className="flex gap-2"><Button aria-label="Previous notification page" disabled={notifications.data.first} size="icon" variant="outline" onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft className="size-4 rtl:rotate-180" /></Button><Button aria-label="Next notification page" disabled={notifications.data.last} size="icon" variant="outline" onClick={() => setPage((value) => value + 1)}><ChevronRight className="size-4 rtl:rotate-180" /></Button></div></div>}
      </div>
    </section>
  )
}
