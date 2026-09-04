import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RegisterPage } from "@/features/auth/pages/register-page"
import { renderWithProviders } from "@/test/render"

describe("registration", () => {
  it("validates required fields and password confirmation before calling the backend", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
    const user = userEvent.setup()
    renderWithProviders(<RegisterPage />)

    await user.click(screen.getByRole("button", { name: "Create account" }))

    expect(await screen.findByText("Name is required.")).toBeInTheDocument()
    expect(screen.getByText("Email is required.")).toBeInTheDocument()
    expect(screen.getByText("Use at least 12 characters.")).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("shows the check-email state after a real-shaped registration response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      userId: "11111111-1111-1111-1111-111111111111", name: "Nora", maskedEmail: "n***@example.com", emailVerified: false,
    }), { status: 201, headers: { "Content-Type": "application/json" } })))
    const user = userEvent.setup()
    renderWithProviders(<RegisterPage />)
    await user.type(screen.getByLabelText("Full name"), "Nora Tester")
    await user.type(screen.getByLabelText("Email address"), "nora@example.com")
    await user.type(screen.getByLabelText("Password"), "a-secure-password")
    await user.type(screen.getByLabelText("Confirm password"), "a-secure-password")
    await user.click(screen.getByRole("button", { name: "Create account" }))
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument()
    expect(screen.getByText(/n\*\*\*@example\.com/)).toBeInTheDocument()
  })
})
