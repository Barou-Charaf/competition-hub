import { createCompetition, createCompetitionActivity, createCompetitionStage, runCompetitionAction } from "@/features/competitions/api/competitions-api"
import { resetApiClientForTests } from "@/lib/api-client"

const input = { name: "Atlas Cup", description: "Regional tournament", type: "SPORT" as const, startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00:00.000Z", registrationEnd: "2026-10-01T18:00:00.000Z", maxParticipants: 16, visibility: "PRIVATE" as const }

describe("competition API", () => {
  beforeEach(resetApiClientForTests)

  it("uses organization-scoped creation and explicit lifecycle endpoints", async () => {
    const competition = { id: "competition-1", organizationId: "organization-1", slug: "atlas-cup", status: "DRAFT", version: 0, ...input }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(competition), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...competition, status: "REGISTRATION_OPEN" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await createCompetition("organization-1", input)
    await runCompetitionAction("competition-1", "open-registration")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/organizations/organization-1/competitions")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(input) })
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/competitions/competition-1/open-registration")
  })

  it("creates stages and activities through the structure endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "stage-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "activity-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await createCompetitionStage("competition-1", { name: "Group stage", stageType: "ROUND", sequence: 1, startAt: null, endAt: null })
    await createCompetitionActivity("competition-1", { stageId: "stage-1", type: "SPORT_MATCH", durationMinutes: 90, requiredResourceType: "FIELD", sequence: 1 })

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/stages")
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/competitions/competition-1/activities")
  })
})
