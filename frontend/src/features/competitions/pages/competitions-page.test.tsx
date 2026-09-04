import { screen } from "@testing-library/react"
import { CompetitionsPage } from "@/features/competitions/pages/competitions-page"
import { renderWithProviders } from "@/test/render"

const mockList = vi.fn()
let capabilities: string[] = ["VIEW_WORKSPACE", "MANAGE_COMPETITIONS"]

vi.mock("@/features/competitions/api/competitions-api", () => ({ listOrganizationCompetitions: (...args: unknown[]) => mockList(...args) }))
vi.mock("@/features/organizations/hooks/use-organization-workspace", () => ({ useOrganizationWorkspace: () => ({ organization: { id: "organization-1", name: "Atlas Club" }, capabilities }) }))

const page = (content: unknown[]) => ({ content, totalElements: content.length, totalPages: 1, number: 0, size: 20, first: true, last: true, empty: content.length === 0 })

describe("organization competitions page", () => {
  beforeEach(() => { capabilities = ["VIEW_WORKSPACE", "MANAGE_COMPETITIONS"]; mockList.mockReset() })

  it("shows the creation workflow to competition managers", async () => {
    mockList.mockResolvedValue(page([]))
    renderWithProviders(<CompetitionsPage />)
    expect(await screen.findByText("No competitions yet")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "New competition" })).toHaveAttribute("href", "/organizations/organization-1/competitions/new")
  })

  it("allows staff to view competitions without management controls", async () => {
    capabilities = ["VIEW_WORKSPACE"]
    mockList.mockResolvedValue(page([{ id: "competition-1", organizationId: "organization-1", name: "Atlas Cup", slug: "atlas-cup", description: "Regional tournament", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00Z", registrationEnd: "2026-10-01T18:00:00Z", maxParticipants: 16, visibility: "PRIVATE", status: "DRAFT", version: 0 }]))
    renderWithProviders(<CompetitionsPage />)
    expect(await screen.findByRole("heading", { name: "Atlas Cup" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "New competition" })).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: /open competition/i })).toBeInTheDocument()
  })
})
