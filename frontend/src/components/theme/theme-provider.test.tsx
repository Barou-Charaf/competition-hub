import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider"

function ThemeProbe() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  return <button type="button" onClick={() => setTheme("light")}>{theme}:{resolvedTheme}</button>
}

describe("ThemeProvider", () => {
  it("defaults to dark and persists an explicit light preference", async () => {
    render(<ThemeProvider><ThemeProbe /></ThemeProvider>)
    expect(screen.getByRole("button")).toHaveTextContent("dark:dark")
    expect(document.documentElement).toHaveClass("dark")
    fireEvent.click(screen.getByRole("button"))
    await waitFor(() => expect(screen.getByRole("button")).toHaveTextContent("light:light"))
    expect(document.documentElement).not.toHaveClass("dark")
    expect(localStorage.getItem("competition-hub-theme")).toBe("light")
  })
})
