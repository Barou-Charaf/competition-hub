import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PlatformActionDialog } from "@/features/platform/components/platform-action-dialog"
import { renderWithProviders } from "@/test/render"

describe("platform action confirmation", () => {
  it("requires an explicit reason before a privileged state transition", async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    renderWithProviders(<PlatformActionDialog open onOpenChange={() => undefined} title="Suspend organization" description="Members will lose access." confirmLabel="Suspend organization" destructive pending={false} onConfirm={onConfirm} />)
    const confirm = screen.getByRole("button", { name: "Suspend organization" })
    expect(confirm).toBeDisabled()
    await user.type(screen.getByRole("textbox", { name: "Reason or message" }), "Confirmed policy violation")
    expect(confirm).toBeEnabled()
    await user.click(confirm)
    expect(onConfirm).toHaveBeenCalledWith("Confirmed policy violation")
  })
})
