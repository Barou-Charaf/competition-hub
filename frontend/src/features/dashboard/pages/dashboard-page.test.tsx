import { screen } from "@testing-library/react"
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page"
import { renderWithProviders } from "@/test/render"

vi.mock("@/features/auth/components/auth-provider", () => ({
  useAuth: () => ({ user: { name: "Amina Organizer" } }),
}))

const emptyPage = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 3, first: true, last: true, empty: true }

describe("user dashboard", () => {
  it("shows real empty states and the organization application action", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => new Response(JSON.stringify(emptyPage), { status: 200, headers: { "Content-Type": "application/json" } })))
    renderWithProviders(<DashboardPage />)

    expect(screen.getByRole("heading", { name: "Welcome, Amina Organizer" })).toBeInTheDocument()
    expect(await screen.findByText("You don't belong to an organization yet.")).toBeInTheDocument()
    expect(screen.getByText("You haven't submitted an organization application.")).toBeInTheDocument()
    expect(screen.getByText("You're all caught up. New account and application updates will appear here.")).toBeInTheDocument()
    expect(screen.getAllByRole("link", { name: /apply for an organization|start application/i }).length).toBeGreaterThan(0)
  })
})
