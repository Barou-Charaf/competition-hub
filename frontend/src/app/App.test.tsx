import { FoundationPage } from "@/pages/foundation-page"

import { screen } from "@testing-library/react"
import { renderWithProviders } from "@/test/render"

describe("public foundation", () => {
  it("renders the product message and entry actions", () => {
    renderWithProviders(<FoundationPage />)
    expect(screen.getByRole("heading", { name: /plan\. organize\. compete\./i })).toBeInTheDocument()
    for (const link of screen.getAllByRole("link", { name: /explore competitions/i })) {
      expect(link).toHaveAttribute("href", "/competitions")
    }
  })
})
