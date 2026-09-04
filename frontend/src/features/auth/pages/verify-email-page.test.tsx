import { screen } from "@testing-library/react"
import { resetConfirmationCacheForTests } from "@/features/auth/api/auth-api"
import { VerifyEmailPage } from "@/features/auth/pages/verify-email-page"
import { renderWithProviders } from "@/test/render"

describe("email verification", () => {
  beforeEach(resetConfirmationCacheForTests)

  it("reads the query token, confirms it once, and shows success", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)
    renderWithProviders(<VerifyEmailPage />, { initialEntries: ["/verify-email?token=single-use-token"] })
    expect(screen.getByText("Verifying your email…")).toBeInTheDocument()
    expect(await screen.findByText("Your email has been verified.")).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ token: "single-use-token" }))
  })

  it("does not call the backend when the token is missing", () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
    renderWithProviders(<VerifyEmailPage />, { initialEntries: ["/verify-email"] })
    expect(screen.getByText("Verification link is invalid or expired.")).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
