import { render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { AppNavigation } from "@/components/layout/app-navigation"
import { AuthProvider } from "@/features/auth/components/auth-provider"
import type { AuthUser } from "@/features/auth/types/auth"
import { resetApiClientForTests } from "@/lib/api-client"

const baseUser: AuthUser = {
  id: "77777777-7777-7777-7777-777777777777",
  name: "Ada Admin",
  email: "ada@example.com",
  emailVerified: true,
  enabled: true,
  platformRoles: [],
  createdAt: "2026-08-30T10:00:00Z",
  updatedAt: "2026-08-30T10:00:00Z",
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

function renderNavigation(user: AuthUser) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = String(input)
    if (url.endsWith("/api/auth/refresh")) return json({ accessToken: "access", tokenType: "Bearer", expiresIn: 900, user })
    if (url.endsWith("/api/me")) return json(user)
    return json({}, 404)
  })
  vi.stubGlobal("fetch", fetchMock)
  render(<MemoryRouter><AuthProvider><AppNavigation /></AuthProvider></MemoryRouter>)
  return fetchMock
}

describe("authenticated navigation", () => {
  beforeEach(() => resetApiClientForTests())

  it("restores the session but hides platform navigation from an ordinary user", async () => {
    const fetchMock = renderNavigation(baseUser)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(screen.queryByText("Administration")).not.toBeInTheDocument()
  })

  it("shows platform navigation only for a platform administrator", async () => {
    renderNavigation({ ...baseUser, platformRoles: ["PLATFORM_ADMIN"] })
    expect(await screen.findByText("Admin dashboard")).toBeInTheDocument()
    expect(screen.getByText("Review queue")).toBeInTheDocument()
  })
})
