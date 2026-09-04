import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ApplicationWizardPage } from "@/features/applications/pages/application-wizard-page"
import { renderWithProviders } from "@/test/render"

describe("organization application wizard", () => {
  it("validates each step before advancing", async () => {
    const user = userEvent.setup()
    renderWithProviders(<ApplicationWizardPage />, { initialEntries: ["/applications/new"] })
    expect(screen.getByRole("heading", { name: "What kind of organization are you registering?" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Continue/ }))
    expect(screen.getByRole("heading", { name: "Basic information" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Continue/ }))
    expect(await screen.findByText("Organization name is required.")).toBeInTheDocument()
    expect(screen.getByText("Description is required.")).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Contact information" })).not.toBeInTheDocument()
  })
})
