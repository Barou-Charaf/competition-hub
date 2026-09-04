import { QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { queryClient } from "@/app/query-client"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { AuthProvider } from "@/features/auth/components/auth-provider"
import { LoginPage } from "@/features/auth/pages/login-page"
import { resetApiClientForTests } from "@/lib/api-client"

const userResponse = {
  id: "22222222-2222-2222-2222-222222222222", name: "Login User", email: "login@example.com",
  emailVerified: true, enabled: true, platformRoles: [], createdAt: "2026-08-30T10:00:00Z", updatedAt: "2026-08-30T10:00:00Z",
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

describe("login", () => {
  beforeEach(() => { resetApiClientForTests(); queryClient.clear() })

  it("establishes the in-memory session and returns to the intended route", async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input)
      if (url.endsWith("/api/auth/refresh")) return json({ code: "INVALID_REFRESH_TOKEN", message: "No session" }, 401)
      if (url.endsWith("/api/auth/login")) return json({ accessToken: "memory-only-token", tokenType: "Bearer", expiresIn: 900, user: userResponse })
      return json({}, 404)
    })
    vi.stubGlobal("fetch", fetchMock)
    const user = userEvent.setup()
    render(
      <ThemeProvider><QueryClientProvider client={queryClient}><AuthProvider>
        <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: "/applications" } }]}>
          <Routes><Route path="/login" element={<LoginPage />} /><Route path="/applications" element={<h1>Applications destination</h1>} /></Routes>
        </MemoryRouter>
      </AuthProvider></QueryClientProvider></ThemeProvider>,
    )
    await user.type(screen.getByLabelText("Email address"), "login@example.com")
    await user.type(screen.getByLabelText("Password"), "correct-password")
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    expect(await screen.findByRole("heading", { name: "Applications destination" })).toBeInTheDocument()
    expect(localStorage.getItem("accessToken")).toBeNull()
  })
})
