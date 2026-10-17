import { screen } from "@testing-library/react"
import { InvitationAcceptancePage } from "@/features/organizations/pages/invitation-acceptance-page"
import { useAuth } from "@/features/auth/components/auth-provider"
import { renderWithProviders } from "@/test/render"

vi.mock("@/features/auth/components/auth-provider", () => ({ useAuth: vi.fn() }))

describe("invitation acceptance page", () => {
  it("shows a valid invitation and preserves the link through sign-in and registration", async () => {
    vi.mocked(useAuth).mockReturnValue({ status: "anonymous", user: null, bootstrapError: null, establishSession: vi.fn(), updateAuthenticatedUser: vi.fn(), clearSession: vi.fn() })
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      organizationName: "Atlas Club", targetRole: "STAFF", maskedEmail: "m***@example.com", expiresAt: "2026-09-02T10:00:00Z",
    }), { status: 200, headers: { "Content-Type": "application/json" } })))

    renderWithProviders(<InvitationAcceptancePage />, { initialEntries: ["/invitations/accept?token=safe-token"] })

    expect(await screen.findByRole("heading", { name: "Join Atlas Club" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /sign in to accept/i })).toHaveAttribute("href", "/login")
    expect(screen.getByRole("link", { name: /create an account/i })).toHaveAttribute("href", expect.stringContaining("returnTo="))
    expect(screen.queryByText("Page not found")).not.toBeInTheDocument()
  })
})
