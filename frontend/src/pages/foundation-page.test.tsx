import { screen } from "@testing-library/react"
import { FoundationPage } from "@/pages/foundation-page"
import { renderWithProviders } from "@/test/render"

describe("landing page", () => {
  it("presents the product, its capabilities, and clear entry points", () => {
    renderWithProviders(<FoundationPage />)
    expect(screen.getByRole("heading", { name: /Plan\. Organize\. Compete\./i })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "From first verification to the final result." })).toBeInTheDocument()
    expect(screen.getByText("Smart scheduling")).toBeInTheDocument()
    expect(screen.getAllByRole("link", { name: /create an account|get started/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole("link", { name: "Sign in" }).length).toBeGreaterThan(0)
  })
})
