import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NotificationsPage } from "@/features/notifications/pages/notifications-page"
import { renderWithProviders } from "@/test/render"

const notification = {
  id: "notification-1", type: "ORGANIZATION_INFORMATION_REQUESTED", title: "More information requested",
  message: "Please clarify the registration details.", read: false, relatedEntityType: "ORGANIZATION_APPLICATION",
  relatedEntityId: "application-1", createdAt: "2026-08-31T20:00:00Z", readAt: null,
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

describe("notification center", () => {
  it("renders unread activity and calls the owner-scoped read endpoint", async () => {
    const page = { content: [notification], totalElements: 1, totalPages: 1, number: 0, size: 10, first: true, last: true, empty: false }
    const fetchMock = vi.fn(async (input: string | URL | Request, options?: RequestInit) => {
      const url = String(input)
      if (url.includes("/unread-count")) return json({ unreadCount: 1 })
      if (url.endsWith("/notification-1/read") && options?.method === "PATCH") return json({ ...notification, read: true, readAt: "2026-08-31T20:01:00Z" })
      if (url.includes("/api/me/notifications?")) return json(page)
      return json({}, 404)
    })
    vi.stubGlobal("fetch", fetchMock)
    const user = userEvent.setup()

    renderWithProviders(<NotificationsPage />)

    expect(await screen.findByRole("heading", { name: "More information requested" })).toBeInTheDocument()
    expect(screen.getByText("Please clarify the registration details.")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Mark More information requested as read" }))
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/me/notifications/notification-1/read"), expect.objectContaining({ method: "PATCH" }))
  })

  it("requests the unread-only server page when the filter changes", async () => {
    const empty = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 10, first: true, last: true, empty: true }
    const fetchMock = vi.fn(async (input: string | URL | Request) => String(input).includes("/unread-count") ? json({ unreadCount: 0 }) : json(empty))
    vi.stubGlobal("fetch", fetchMock)
    const user = userEvent.setup()

    renderWithProviders(<NotificationsPage />)
    await screen.findByText("No notifications yet")
    await user.click(screen.getByRole("button", { name: /^Unread/ }))

    expect(await screen.findByText("No unread notifications")).toBeInTheDocument()
    expect(fetchMock.mock.calls.some(([input]) => String(input).includes("unreadOnly=true"))).toBe(true)
  })
})
