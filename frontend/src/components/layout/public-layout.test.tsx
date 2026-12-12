import { screen } from "@testing-library/react"
import { Route, Routes } from "react-router-dom"
import { PublicLayout } from "@/components/layout/public-layout"
import { AppNavigation } from "@/components/layout/app-navigation"
import { FoundationPage } from "@/pages/foundation-page"
import { renderWithProviders } from "@/test/render"

let status = "anonymous"
vi.mock("@/features/auth/components/auth-provider", () => ({ useAuth: () => ({ status, user: null }) }))
beforeEach(() => { status = "anonymous" })

it.each(["/", "/competitions"])("offers workspace access instead of registration to signed-in visitors on %s", (path) => {
  status = "authenticated"
  renderWithProviders(<Routes><Route element={<PublicLayout />}><Route path="/" element={<FoundationPage />} /><Route path="/competitions" element={<p>Competitions</p>} /></Route></Routes>, { initialEntries: [path] })
  expect(screen.getAllByRole("link", { name: "Access workspace" }).every((link) => link.getAttribute("href") === "/dashboard")).toBe(true)
  expect(screen.queryByRole("link", { name: /sign in|get started|create an account/i })).not.toBeInTheDocument()
})
it("keeps guest actions and avoids flashing them while restoring a session", () => {
  status = "bootstrapping"
  const view = renderWithProviders(<PublicLayout />)
  expect(screen.queryByRole("link", { name: "Get started" })).not.toBeInTheDocument()
  status = "anonymous"
  view.rerender(<PublicLayout />)
  expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/register")
  expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login")
})
it("links the workspace sidebar back to the landing page", () => {
  renderWithProviders(<AppNavigation />)
  expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/")
})
