import { configureSportsCompetition, finishMatch, generateFixtures, getSportsConfig, startMatch } from "@/features/sports/api/sports-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("sports API", () => {
  beforeEach(resetApiClientForTests)

  it("reads and configures sports rules through the competition endpoint", async () => {
    const input = { sportCode: "FOOTBALL" as const, format: "ROUND_ROBIN" as const, matchDurationMinutes: 90, minimumRestMinutes: 60, winPoints: 3, drawPoints: 1, lossPoints: 0 }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ competitionId: "competition-1", sportName: "Football", ...input }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 201 }))
    vi.stubGlobal("fetch", fetchMock)

    await getSportsConfig("competition-1")
    await configureSportsCompetition("competition-1", input)

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/sports-config")
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(input) })
  })

  it("uses explicit fixture and match lifecycle endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "match-1", status: "IN_PROGRESS" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "match-1", status: "FINISHED" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await generateFixtures("competition-1")
    await startMatch("match-1")
    await finishMatch("match-1", 2, 1)

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/matches/generate")
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/matches/match-1/start")
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify({ homeScore: 2, awayScore: 1, winnerParticipantId: null, decision: null }) })
  })

  it("submits the declared winner and method for a tied knockout match", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({ id: "match-1", status: "FINISHED" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await finishMatch("match-1", 4, 4, "home-1", "GOLDEN_POINT")

    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify({ homeScore: 4, awayScore: 4, winnerParticipantId: "home-1", decision: "GOLDEN_POINT" }) })
  })
})
