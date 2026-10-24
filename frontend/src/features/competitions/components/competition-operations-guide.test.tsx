import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CompetitionOperationsGuide } from "@/features/competitions/components/competition-operations-guide"
import type { Competition } from "@/features/competitions/types/competition"
import { ApiError } from "@/lib/errors"
import { renderWithProviders } from "@/test/render"

const mockConfig = vi.fn()
const mockParticipants = vi.fn()
const mockResources = vi.fn()
const mockResourceAvailability = vi.fn()
const mockAddAvailability = vi.fn()
const mockStaff = vi.fn()
const mockStaffAvailability = vi.fn()
const mockMatches = vi.fn()
const mockFixtures = vi.fn()
const mockSchedule = vi.fn()

vi.mock("@/features/competitions/api/competitions-api", () => ({ runCompetitionAction: vi.fn() }))
vi.mock("@/features/participants/api/participants-api", () => ({ listCompetitionParticipants: (...args: unknown[]) => mockParticipants(...args) }))
vi.mock("@/features/resources/api/resources-api", () => ({
  addResourceAvailability: (...args: unknown[]) => mockAddAvailability(...args),
  listOrganizationResources: (...args: unknown[]) => mockResources(...args),
  listResourceAvailability: (...args: unknown[]) => mockResourceAvailability(...args),
}))
vi.mock("@/features/staff/api/staff-api", () => ({
  listCompetitionStaff: (...args: unknown[]) => mockStaff(...args),
  listStaffAvailability: (...args: unknown[]) => mockStaffAvailability(...args),
}))
vi.mock("@/features/sports/api/sports-api", () => ({
  getSportsConfig: (...args: unknown[]) => mockConfig(...args),
  listMatches: (...args: unknown[]) => mockMatches(...args),
  generateFixtures: (...args: unknown[]) => mockFixtures(...args),
}))
vi.mock("@/features/scheduling/api/scheduling-api", () => ({ generateSchedule: (...args: unknown[]) => mockSchedule(...args) }))

const page = (content: unknown[]) => ({ content, totalElements: content.length, totalPages: 1, number: 0, size: 100, first: true, last: true, empty: content.length === 0 })
const competition: Competition = { id: "competition-1", organizationId: "organization-1", name: "Atlas Cup", slug: "atlas-cup", description: "Regional cup", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00Z", registrationEnd: "2026-10-01T18:00:00Z", maxParticipants: 16, visibility: "PRIVATE", status: "DRAFT", version: 0 }
const config = { competitionId: "competition-1", sportCode: "FOOTBALL", sportName: "Football", sportCategory: "TEAM", requiredResourceType: "FIELD", format: "ROUND_ROBIN", matchDurationMinutes: 90, minimumRestMinutes: 60, winPoints: 3, drawPoints: 1, lossPoints: 0, combatRules: null }

describe("competition operations guide", () => {
  beforeEach(() => {
    mockConfig.mockReset()
    mockParticipants.mockReset().mockResolvedValue(page([]))
    mockResources.mockReset().mockResolvedValue(page([]))
    mockResourceAvailability.mockReset().mockResolvedValue([])
    mockAddAvailability.mockReset().mockResolvedValue({ id: "availability-new" })
    mockStaff.mockReset().mockResolvedValue(page([]))
    mockStaffAvailability.mockReset().mockResolvedValue([])
    mockMatches.mockReset().mockResolvedValue([])
    mockFixtures.mockReset().mockResolvedValue([])
    mockSchedule.mockReset().mockResolvedValue({ id: "schedule-1" })
  })

  it("directs a draft manager to choose a sport when no setup exists", async () => {
    mockConfig.mockRejectedValue(new ApiError({ status: 404, code: "RESOURCE_NOT_FOUND", message: "Sports configuration not found.", details: [] }))
    renderWithProviders(<CompetitionOperationsGuide canManage competition={competition} />)
    expect(await screen.findByRole("heading", { name: "Prepare, generate, and publish" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Choose sport" })).toBeInTheDocument()
  })

  it("generates fixtures before the schedule when a closed roster is ready", async () => {
    const user = userEvent.setup()
    mockConfig.mockResolvedValue(config)
    mockParticipants.mockResolvedValue(page([
      { id: "p1", status: "APPROVED" }, { id: "p2", status: "APPROVED" },
    ]))
    mockResources.mockResolvedValue(page([{ id: "field-1", organizationId: "organization-1", venueId: "venue-1", name: "Atlas Field", type: "FIELD", capacity: 100, status: "ACTIVE" }]))
    mockResourceAvailability.mockResolvedValue([{ id: "availability-1", resourceId: "field-1", startAt: "2026-10-10T18:00:00Z", endAt: "2026-10-12T22:00:00Z", type: "AVAILABLE", reason: null }])
    mockStaff.mockResolvedValue(page([{ id: "staff-1", competitionId: "competition-1", userId: "user-1", userName: "Referee", userEmail: "referee@example.com", role: "REFEREE", status: "ACTIVE" }]))
    mockStaffAvailability.mockResolvedValue([{ id: "staff-window-1", competitionStaffId: "staff-1", startAt: "2026-10-10T18:00:00Z", endAt: "2026-10-12T22:00:00Z", type: "AVAILABLE" }])
    renderWithProviders(<CompetitionOperationsGuide canManage competition={{ ...competition, maxParticipants: 2, status: "REGISTRATION_CLOSED" }} />)

    const button = await screen.findByRole("button", { name: "Generate competition plan" })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    expect(mockFixtures).toHaveBeenCalledWith("competition-1")
    expect(mockSchedule).toHaveBeenCalledWith("competition-1")
    expect(mockFixtures.mock.invocationCallOrder[0]).toBeLessThan(mockSchedule.mock.invocationCallOrder[0])
  })

  it("applies one daily time range to selected resources across the competition period", async () => {
    const user = userEvent.setup()
    mockConfig.mockResolvedValue(config)
    mockResources.mockResolvedValue(page([{ id: "field-1", organizationId: "organization-1", venueId: "venue-1", name: "Atlas Field", type: "FIELD", capacity: 100, status: "ACTIVE" }]))
    renderWithProviders(<CompetitionOperationsGuide canManage competition={competition} />)

    await user.click(await screen.findByText("Quick daily availability"))
    const button = screen.getByRole("button", { name: "Apply daily hours" })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    await waitFor(() => expect(mockAddAvailability).toHaveBeenCalledTimes(3))
    expect(mockAddAvailability).toHaveBeenCalledWith("field-1", expect.objectContaining({ type: "AVAILABLE", reason: "Competition daily operating hours" }))
  })

  it("keeps final-roster closing disabled until every required place is approved", async () => {
    mockConfig.mockResolvedValue(config)
    mockParticipants.mockResolvedValue(page([
      { id: "p1", status: "APPROVED" }, { id: "p2", status: "APPROVED" },
      { id: "p3", status: "APPROVED" },
    ]))
    renderWithProviders(<CompetitionOperationsGuide canManage competition={{ ...competition, maxParticipants: 8, status: "REGISTRATION_OPEN" }} />)

    const button = await screen.findByRole("button", { name: "Close final roster" })
    await waitFor(() => expect(button).toBeDisabled())
    expect(screen.getByText("Keep registration open until all 8 required participants are approved.")).toBeInTheDocument()
  })
})
