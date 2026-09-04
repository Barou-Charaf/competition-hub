import { assignProjectMentor, configureHackathon, evaluateProject, publishHackathonResults } from "@/features/hackathons/api/hackathons-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("hackathon API", () => {
  beforeEach(resetApiClientForTests)

  it("uses explicit configuration and judging contracts", async () => {
    const input = { minTeamSize: 1, maxTeamSize: 5, projectSubmissionDeadline: "2026-10-01T12:00:00Z", pitchDurationMinutes: 10, judgingMode: "PANEL" as const, mentorsEnabled: true }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(input), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "evaluation-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await configureHackathon("competition-1", input)
    await evaluateProject("project-1", "criterion-1", 8.5, "Strong execution")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/hackathon-config")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(input) })
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify({ criterionId: "criterion-1", score: 8.5, comment: "Strong execution" }) })
  })

  it("uses mentor assignment and publication endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "project-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ resultsPublishedAt: "2026-10-03T12:00:00Z" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await assignProjectMentor("project-1", "staff-1")
    await publishHackathonResults("competition-1")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/projects/project-1/mentor")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ staffId: "staff-1" }) })
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/competitions/competition-1/hackathon-results/publish")
  })
})
