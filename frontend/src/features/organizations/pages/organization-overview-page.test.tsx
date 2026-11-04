import { StrictMode } from "react"
import { screen } from "@testing-library/react"
import { OrganizationLogo, OrganizationOverviewPage } from "@/features/organizations/pages/organization-overview-page"
import { renderWithProviders } from "@/test/render"

const mockLogo = vi.fn()
const mockWorkspace = vi.fn()
vi.mock("@/features/organizations/api/organizations-api", () => ({ getOrganizationLogoContent: (...args: unknown[]) => mockLogo(...args) }))
vi.mock("@/features/organizations/hooks/use-organization-workspace", () => ({ useOrganizationWorkspace: () => mockWorkspace() }))

describe("organization overview logo", () => {
  beforeEach(() => {
    mockLogo.mockReset()
    mockWorkspace.mockReset().mockReturnValue({
      organization: { id: "organization-1", name: "Atlas Club", slug: "atlas-club", description: "A local sports organization", type: "SPORTS_CLUB", logoUrl: "/logo", email: "club@example.com", phone: "0600000000", address: "Main Street", city: "Rabat", website: null, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", version: 0 },
      membership: { id: "membership-1", organizationId: "organization-1", userId: "user-1", role: "ORGANIZATION_OWNER", status: "ACTIVE", joinedAt: "2026-01-01T00:00:00Z", version: 0 },
      capabilities: [],
      hasLogo: true,
    })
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

  it("uses the full right column for the logo without the access explanation card", async () => {
    mockLogo.mockResolvedValue(new Blob(["logo"], { type: "image/png" }))
    renderWithProviders(<OrganizationOverviewPage />)

    expect(await screen.findByRole("img", { name: "Atlas Club logo" })).toBeInTheDocument()
    expect(screen.queryByText("Backend-authorized access")).not.toBeInTheDocument()
  })
})
