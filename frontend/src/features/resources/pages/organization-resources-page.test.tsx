import { fireEvent, screen, waitFor } from "@testing-library/react"
import { OrganizationResourcesPage } from "@/features/resources/pages/organization-resources-page"
import { renderWithProviders } from "@/test/render"

const mockListVenues = vi.fn()
const mockListResources = vi.fn()
const mockSearchVenues = vi.fn()
let capabilities: string[] = ["VIEW_WORKSPACE", "MANAGE_COMPETITIONS"]

vi.mock("@/features/resources/api/resources-api", () => ({
  addResourceAvailability: vi.fn(), changeResourceStatus: vi.fn(), createResource: vi.fn(), createVenue: vi.fn(),
  listOrganizationResources: (...args: unknown[]) => mockListResources(...args),
  listOrganizationVenues: (...args: unknown[]) => mockListVenues(...args),
  searchVenueSuggestions: (...args: unknown[]) => mockSearchVenues(...args),
  listResourceAvailability: vi.fn(), removeResourceAvailability: vi.fn(),
}))
vi.mock("@/features/organizations/hooks/use-organization-workspace", () => ({
  useOrganizationWorkspace: () => ({ organization: { id: "organization-1", name: "Atlas Club", city: "Rabat" }, capabilities }),
}))

const page = (content: unknown[]) => ({ content, totalElements: content.length, totalPages: 1, number: 0, size: 50, first: true, last: true, empty: content.length === 0 })
const venue = { id: "22222222-2222-4222-8222-222222222222", organizationId: "organization-1", name: "Atlas Arena", address: "1 Main Road", city: "Rabat", latitude: null, longitude: null, description: null }
const resource = { id: "resource-1", organizationId: "organization-1", venueId: venue.id, name: "Court A", type: "COURT", capacity: 80, status: "ACTIVE" }

describe("organization resources page", () => {
  beforeEach(() => {
    capabilities = ["VIEW_WORKSPACE", "MANAGE_COMPETITIONS"]
    mockListVenues.mockReset().mockResolvedValue(page([venue]))
    mockListResources.mockReset().mockResolvedValue(page([resource]))
    mockSearchVenues.mockReset().mockResolvedValue([])
  })

  it("shows creation and status controls to competition managers", async () => {
    renderWithProviders(<OrganizationResourcesPage />)
    expect(await screen.findByText("Court A", {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create venue" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create resource" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save status" })).toBeInTheDocument()
  })

  it("lets ordinary members view inventory without management controls", async () => {
    capabilities = ["VIEW_WORKSPACE"]
    renderWithProviders(<OrganizationResourcesPage />)
    expect(await screen.findByRole("heading", { name: "Court A" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Create venue" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Save status" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /availability/i })).toBeInTheDocument()
  })

  it("fills the editable venue form from a selected place suggestion", async () => {
    mockSearchVenues.mockResolvedValueOnce([{
      id: "place-1",
      name: "Stade Municipal",
      formattedAddress: "Stade Municipal, Beni Mellal, Maroc",
      city: "Beni Mellal",
      latitude: 32.3373,
      longitude: -6.3498,
    }])
    renderWithProviders(<OrganizationResourcesPage />)
    await screen.findByText("Court A", {}, { timeout: 5000 })

    fireEvent.change(screen.getByPlaceholderText("Search by venue name or address…"), { target: { value: "Stade" } })
    expect(await screen.findByRole("option", { name: /Stade Municipal/ }, { timeout: 3000 })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("option", { name: /Stade Municipal/ }))

    await waitFor(() => {
      expect(screen.getByLabelText("Venue name")).toHaveValue("Stade Municipal")
      expect(screen.getByLabelText("Address")).toHaveValue("Stade Municipal, Beni Mellal, Maroc")
      expect(screen.getByLabelText("City")).toHaveValue("Beni Mellal")
      expect(screen.getByLabelText("Latitude (optional)")).toHaveValue("32.3373")
      expect(screen.getByLabelText("Longitude (optional)")).toHaveValue("-6.3498")
    })
  })
})
