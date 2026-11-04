import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Competition } from "@/features/competitions/types/competition"
import { SchedulingOperationsPanel } from "@/features/scheduling/components/scheduling-operations-panel"
import { renderWithProviders } from "@/test/render"

const mockCurrent = vi.fn()
const mockVersions = vi.fn()
const mockConstraints = vi.fn()
const mockDisruptions = vi.fn()
const mockDeleteSchedule = vi.fn()
vi.mock("@/features/scheduling/api/scheduling-api", () => ({
  approveSchedule: vi.fn(), compareSchedules: vi.fn(), createConstraint: vi.fn(), createDisruption: vi.fn(), deleteConstraint: vi.fn(), generateSchedule: vi.fn(), publishSchedule: vi.fn(), reschedule: vi.fn(), updateConstraint: vi.fn(),
  deleteSchedule: (...args: unknown[]) => mockDeleteSchedule(...args),
  getCurrentSchedule: (...args: unknown[]) => mockCurrent(...args),
  listSchedules: (...args: unknown[]) => mockVersions(...args),
  listConstraints: (...args: unknown[]) => mockConstraints(...args),
  listDisruptions: (...args: unknown[]) => mockDisruptions(...args),
}))

const competition: Competition = { id: "competition-1", organizationId: "organization-1", name: "Atlas Cup", slug: "atlas-cup", description: "Regional cup", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00Z", registrationEnd: "2026-10-01T18:00:00Z", maxParticipants: 16, visibility: "PRIVATE", status: "SCHEDULE_PUBLISHED", version: 2 }
const schedule = { id: "schedule-1", competitionId: "competition-1", version: 1, status: "PUBLISHED", hardScore: 0, softScore: 0, generatedAt: "2026-10-01T12:00:00Z", assignments: [{ activityId: "activity-1", activityType: "SPORT_MATCH", activitySequence: 1, resourceId: "resource-1", resourceName: "Atlas Field", resourceType: "FIELD", staffId: "staff-1", staffRole: "REFEREE", staffUserId: "user-1", staffName: "Rachid Referee", judgeStaffId: "staff-2", judgeUserId: "user-2", judgeName: "Jamal Judge", startAt: "2026-10-10T10:00:00Z", endAt: "2026-10-10T11:30:00Z" }] }

describe("scheduling operations panel", () => {
  beforeEach(() => {
    mockCurrent.mockReset().mockResolvedValue(schedule)
    mockVersions.mockReset().mockResolvedValue({ content: [schedule] })
    mockConstraints.mockReset().mockResolvedValue([])
    mockDisruptions.mockReset().mockResolvedValue([])
    mockDeleteSchedule.mockReset().mockResolvedValue(undefined)
  })

  it("lets members read the current schedule without management controls", async () => {
    renderWithProviders(<SchedulingOperationsPanel canManage={false} competition={competition} />)
    expect(await screen.findByText("Atlas Field")).toBeInTheDocument()
    expect(screen.getByText("Rachid Referee")).toBeInTheDocument()
    expect(screen.getByText("Jamal Judge")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Generate another proposal" })).not.toBeInTheDocument()
    expect(mockVersions).not.toHaveBeenCalled()
  })

  it("shows version, constraint, and disruption workflows to managers", async () => {
    const user = userEvent.setup()
    renderWithProviders(<SchedulingOperationsPanel canManage competition={competition} />)
    expect(await screen.findByRole("heading", { name: "Schedule versions" })).toBeInTheDocument()
    expect(await screen.findAllByText("Atlas Field")).not.toHaveLength(0)
    expect(screen.getByRole("button", { name: "Generate another proposal" })).toBeInTheDocument()
    await user.click(screen.getByText("Advanced scheduling constraints"))
    expect(screen.getByRole("button", { name: "Add constraint" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Record disruption" })).toBeInTheDocument()
  })

  it("lets a manager delete a proposed schedule after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true)
    mockVersions.mockResolvedValue({ content: [{ ...schedule, id: "proposal-2", status: "PROPOSED" }] })
    const user = userEvent.setup()

    renderWithProviders(<SchedulingOperationsPanel canManage competition={competition} />)
    await user.click(await screen.findByRole("button", { name: "Delete proposal" }))

    expect(window.confirm).toHaveBeenCalledWith("Delete this schedule proposal? This cannot be undone.")
    expect(mockDeleteSchedule.mock.calls[0]?.[0]).toBe("proposal-2")
  })
})
