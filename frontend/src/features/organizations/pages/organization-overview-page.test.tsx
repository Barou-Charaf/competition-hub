import { StrictMode } from "react"
import { screen } from "@testing-library/react"
import { OrganizationLogo } from "@/features/organizations/pages/organization-overview-page"
import { renderWithProviders } from "@/test/render"

const mockLogo = vi.fn()
vi.mock("@/features/organizations/api/organizations-api", () => ({ getOrganizationLogoContent: (...args: unknown[]) => mockLogo(...args) }))

describe("organization overview logo", () => {
  beforeEach(() => {
    mockLogo.mockReset()
    vi.stubGlobal("URL", { ...URL, createObjectURL: vi.fn().mockReturnValueOnce("blob:first").mockReturnValueOnce("blob:second"), revokeObjectURL: vi.fn() })
  })

  it("renders downloaded logo content through an object URL", async () => {
    mockLogo.mockResolvedValue(new Blob(["logo"], { type: "image/png" }))
    renderWithProviders(<StrictMode><OrganizationLogo id="organization-1" name="Atlas Club" /></StrictMode>)
    const image = await screen.findByRole("img", { name: "Atlas Club logo" })
    expect(image).toHaveAttribute("src", "blob:first")
  })

  it("reports a failed logo download instead of showing an unexplained placeholder", async () => {
    mockLogo.mockRejectedValue(new Error("missing file"))
    renderWithProviders(<OrganizationLogo id="organization-1" name="Atlas Club" />)
    expect(await screen.findByRole("alert")).toHaveTextContent("logo could not be loaded")
  })
})
