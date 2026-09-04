import { getUnreadNotificationCount, listNotifications, markAllNotificationsRead, markNotificationRead } from "@/features/notifications/api/notifications-api"
import { resetApiClientForTests } from "@/lib/api-client"

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

describe("personal notifications API", () => {
  beforeEach(resetApiClientForTests)

  it("uses only the authenticated user's notification endpoints", async () => {
    const page = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 10, first: true, last: true, empty: true }
    const notification = { id: "notification-1", type: "TEST", title: "Update", message: "Done", read: true, relatedEntityType: null, relatedEntityId: null, createdAt: "2026-08-31T20:00:00Z", readAt: "2026-08-31T20:01:00Z" }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(json(page))
      .mockResolvedValueOnce(json({ unreadCount: 3 }))
      .mockResolvedValueOnce(json(notification))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)

    await listNotifications(2, 10, true)
    await getUnreadNotificationCount()
    await markNotificationRead("notification-1")
    await markAllNotificationsRead()

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/me/notifications?page=2&size=10&unreadOnly=true")
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/me/notifications/unread-count")
    expect(fetchMock.mock.calls[2]?.[0]).toContain("/api/me/notifications/notification-1/read")
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe("PATCH")
    expect(fetchMock.mock.calls[3]?.[0]).toContain("/api/me/notifications/read-all")
    expect(fetchMock.mock.calls[3]?.[1]?.method).toBe("POST")
  })
})
