import { screen } from "@testing-library/react"
import { CompetitionStaffPanel } from "@/features/staff/components/competition-staff-panel"
import type { Competition } from "@/features/competitions/types/competition"
import { renderWithProviders } from "@/test/render"

const mockList = vi.fn()
const mockMembers = vi.fn()
vi.mock("@/features/staff/api/staff-api", () => ({ listCompetitionStaff: (...args: unknown[]) => mockList(...args), assignCompetitionStaff: vi.fn(), removeCompetitionStaff: vi.fn(), listStaffAvailability: vi.fn(), addStaffAvailability: vi.fn() }))
vi.mock("@/features/organizations/api/organizations-api", () => ({ listOrganizationMembers: (...args: unknown[]) => mockMembers(...args) }))

const base: Competition = { id: "competition-1", organizationId: "organization-1", name: "Atlas Cup", slug: "atlas-cup", description: "Tournament", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00Z", registrationEnd: "2026-10-01T18:00:00Z", maxParticipants: 16, visibility: "PRIVATE", status: "DRAFT", version: 0 }
const emptyPage = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 50, first: true, last: true, empty: true }
const membersPage = { ...emptyPage, content: [
  { id: "membership-1", organizationId: "organization-1", userId: "11111111-1111-1111-1111-111111111111", name: "Alice Referee", email: "alice@example.com", role: "STAFF", status: "ACTIVE", joinedAt: "2026-09-01T09:00:00Z", version: 0 },
  { id: "membership-2", organizationId: "organization-1", userId: "22222222-2222-2222-2222-222222222222", name: "Removed Member", email: "removed@example.com", role: "STAFF", status: "REMOVED", joinedAt: "2026-09-01T09:00:00Z", version: 1 },
], totalElements: 2, empty: false }

describe("competition staff panel", () => {
  beforeEach(() => {
    mockList.mockResolvedValue(emptyPage)
    mockMembers.mockResolvedValue(membersPage)
  })

  it("offers only sport-compatible roles for sports competitions", async () => {
    renderWithProviders(<CompetitionStaffPanel competition={base} />)
    expect(await screen.findByText("No staff members assigned.")).toBeInTheDocument()
    const role = screen.getByLabelText("Staff role")
    expect(role).toHaveTextContent("Referee")
    expect(role).toHaveTextContent("Moderator")
    expect(role).not.toHaveTextContent("Judge")
    expect(role).not.toHaveTextContent("Mentor")
    const member = await screen.findByLabelText("Organization member")
    expect(member).toHaveTextContent("Alice Referee")
    expect(member).not.toHaveTextContent("Removed Member")
    expect(screen.queryByLabelText("Verified user ID")).not.toBeInTheDocument()
  })

  it("offers judge and mentor roles for hackathons", async () => {
    renderWithProviders(<CompetitionStaffPanel competition={{ ...base, type: "HACKATHON" }} />)
    expect(await screen.findByText("No staff members assigned.")).toBeInTheDocument()
    const role = screen.getByLabelText("Staff role")
    expect(role).toHaveTextContent("Judge")
    expect(role).toHaveTextContent("Mentor")
    expect(role).toHaveTextContent("Moderator")
    expect(role).not.toHaveTextContent("Referee")
  })
})
