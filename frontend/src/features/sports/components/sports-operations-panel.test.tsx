import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SportsOperationsPanel } from "@/features/sports/components/sports-operations-panel"
import type { Competition } from "@/features/competitions/types/competition"
import { ApiError } from "@/lib/errors"
import { renderWithProviders } from "@/test/render"

const mockConfig = vi.fn()
const mockMatches = vi.fn()
const mockStandings = vi.fn()
const mockActivities = vi.fn()
const mockStart = vi.fn()

vi.mock("@/features/sports/api/sports-api", () => ({
  configureSportsCompetition: vi.fn(), finishMatch: vi.fn(), generateFixtures: vi.fn(),
  getSportsConfig: (...args: unknown[]) => mockConfig(...args),
  getStandings: (...args: unknown[]) => mockStandings(...args),
  listMatches: (...args: unknown[]) => mockMatches(...args), startMatch: (...args: unknown[]) => mockStart(...args),
}))
vi.mock("@/features/competitions/api/competitions-api", () => ({ listCompetitionActivities: (...args: unknown[]) => mockActivities(...args) }))

const competition: Competition = { id: "competition-1", organizationId: "organization-1", name: "Atlas Cup", slug: "atlas-cup", description: "Regional cup", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00Z", registrationEnd: "2026-10-01T18:00:00Z", maxParticipants: 16, visibility: "PRIVATE", status: "DRAFT", version: 0 }
const config = { competitionId: "competition-1", sportCode: "FOOTBALL", sportName: "Football", sportCategory: "TEAM", requiredResourceType: "FIELD", format: "ROUND_ROBIN", matchDurationMinutes: 90, minimumRestMinutes: 60, winPoints: 3, drawPoints: 1, lossPoints: 0, combatRules: null }

describe("sports operations panel", () => {
  beforeEach(() => {
    mockConfig.mockReset()
    mockMatches.mockReset().mockResolvedValue([])
    mockStandings.mockReset().mockResolvedValue([])
    mockActivities.mockReset().mockResolvedValue([])
    mockStart.mockReset().mockResolvedValue({})
  })

  it("shows draft configuration controls to competition managers", async () => {
    mockConfig.mockRejectedValue(new ApiError({ status: 404, code: "RESOURCE_NOT_FOUND", message: "Sports configuration not found.", details: [] }))
    renderWithProviders(<SportsOperationsPanel canManage competition={competition} />)

    expect(await screen.findByRole("heading", { name: "Choose the sport and format" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save sports setup" })).toBeInTheDocument()
    expect(screen.getByText("Recommended match slot")).toBeInTheDocument()
  })

  it("lets ordinary members read fixtures and standings without management controls", async () => {
    mockConfig.mockResolvedValue(config)
    mockMatches.mockResolvedValue([{ id: "match-1", activityId: "activity-1", homeParticipantId: "home-1", homeParticipantName: "Atlas FC", awayParticipantId: "away-1", awayParticipantName: "Rabat United", homeScore: 2, awayScore: 1, winnerParticipantId: "home-1", winnerParticipantName: "Atlas FC", status: "FINISHED", roundNumber: 1, matchNumber: 1 }])
    mockStandings.mockResolvedValue([{ participantId: "home-1", displayName: "Atlas FC", played: 1, won: 1, drawn: 0, lost: 0, goalsFor: 2, goalsAgainst: 1, goalDifference: 1, points: 3 }])
    renderWithProviders(<SportsOperationsPanel canManage={false} competition={{ ...competition, status: "SCHEDULE_PUBLISHED" }} />)

    expect(await screen.findByText("Rabat United")).toBeInTheDocument()
    expect(screen.getAllByText("Atlas FC").length).toBeGreaterThan(0)
    expect(screen.queryByRole("button", { name: "Generate fixtures" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Save sports setup" })).not.toBeInTheDocument()
  })

  it("requires an official winner and decision when a knockout score is tied", async () => {
    const user = userEvent.setup()
    mockConfig.mockResolvedValue({ ...config, sportCode: "TAEKWONDO", sportName: "Taekwondo", sportCategory: "COMBAT", requiredResourceType: "MAT", format: "KNOCKOUT", combatRules: { rulesetName: "World Taekwondo Kyorugi", scoringSystem: "POINTS", drawResolution: "GOLDEN_SCORE", rounds: 3, roundDurationSeconds: 120, breakDurationSeconds: 60, weighInRequired: true, protectiveEquipmentRequired: true, weightDivisions: ["Fly"] } })
    mockMatches.mockResolvedValue([{ id: "match-1", activityId: "activity-1", homeParticipantId: "home-1", homeParticipantName: "Ahmed", awayParticipantId: "away-1", awayParticipantName: "Omar", homeScore: null, awayScore: null, winnerParticipantId: null, winnerParticipantName: null, resultDecision: null, status: "IN_PROGRESS", roundNumber: 1, matchNumber: 1 }])
    renderWithProviders(<SportsOperationsPanel canManage competition={{ ...competition, status: "SCHEDULE_PUBLISHED" }} />)

    await user.type(await screen.findByLabelText("Ahmed score"), "4")
    await user.type(screen.getByLabelText("Omar score"), "4")

    expect(screen.getByText("Tied score requires an official decision")).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "golden point" })).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "superiority" })).toBeInTheDocument()
  })

  it("confirms and sends a controlled early start", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true)
    const user = userEvent.setup()
    mockConfig.mockResolvedValue(config)
    mockMatches.mockResolvedValue([{ id: "match-early", activityId: "activity-early", homeParticipantId: "home-1", homeParticipantName: "Atlas FC", awayParticipantId: "away-1", awayParticipantName: "Rabat United", homeScore: null, awayScore: null, winnerParticipantId: null, winnerParticipantName: null, status: "CREATED", roundNumber: 1, matchNumber: 1, scheduledStartAt: "2026-11-03T11:00:00Z", scheduledEndAt: "2026-11-03T12:30:00Z", actualStartedAt: null, actualEndedAt: null, startAllowed: true, earlyStart: true, startBlockedReason: null, earliestStartAt: null }])
    mockActivities.mockResolvedValue([{ id: "activity-early", stageId: null, type: "SPORT_MATCH", requiredResourceType: "FIELD", durationMinutes: 90, status: "SCHEDULED", scheduledStart: "2026-11-03T11:00:00Z", scheduledEnd: "2026-11-03T12:30:00Z", assignedResourceId: "resource-1", sequence: 1 }])

    renderWithProviders(<SportsOperationsPanel canManage competition={{ ...competition, status: "SCHEDULE_PUBLISHED" }} />)
    await user.click(await screen.findByRole("button", { name: "Start early" }))

    expect(window.confirm).toHaveBeenCalled()
    expect(mockStart).toHaveBeenCalledWith("match-early", true)
  })

  it("disables starting and explains an unfinished rest period", async () => {
    mockConfig.mockResolvedValue(config)
    mockMatches.mockResolvedValue([{ id: "match-rest", activityId: "activity-rest", homeParticipantId: "home-1", homeParticipantName: "Atlas FC", awayParticipantId: "away-1", awayParticipantName: "Rabat United", homeScore: null, awayScore: null, winnerParticipantId: null, winnerParticipantName: null, status: "CREATED", roundNumber: 2, matchNumber: 5, scheduledStartAt: "2026-11-03T11:00:00Z", scheduledEndAt: "2026-11-03T12:30:00Z", actualStartedAt: null, actualEndedAt: null, startAllowed: false, earlyStart: false, startBlockedReason: "Minimum participant rest has not finished.", earliestStartAt: "2026-11-03T10:30:00Z" }])
    mockActivities.mockResolvedValue([{ id: "activity-rest", stageId: null, type: "SPORT_MATCH", requiredResourceType: "FIELD", durationMinutes: 90, status: "SCHEDULED", scheduledStart: "2026-11-03T11:00:00Z", scheduledEnd: "2026-11-03T12:30:00Z", assignedResourceId: "resource-1", sequence: 5 }])

    renderWithProviders(<SportsOperationsPanel canManage competition={{ ...competition, status: "SCHEDULE_PUBLISHED" }} />)

    expect(await screen.findByText(/Minimum participant rest has not finished/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Start match" })).toBeDisabled()
  })
})
