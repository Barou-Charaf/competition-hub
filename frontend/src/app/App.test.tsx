import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { FoundationPage } from "@/pages/foundation-page"

describe("public foundation", () => {
  it("renders the product message and entry actions", () => {
    render(<ThemeProvider><MemoryRouter><FoundationPage /></MemoryRouter></ThemeProvider>)
    expect(screen.getByRole("heading", { name: /plan\. organize\. compete\./i })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /explore competitions/i })).toHaveAttribute("href", "/competitions")
  })
})
