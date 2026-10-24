import { getGuestRegistrationStatus, getPublicCompetition, getPublicMatches, listPublicCompetitions, registerGuestParticipant, verifyGuestRegistration } from "@/features/public-competitions/api/public-competitions-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("public competition API", () => {
  beforeEach(resetApiClientForTests)

  it("loads the catalog and slug detail through public routes", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: [] }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "competition-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await listPublicCompetitions()
    await getPublicCompetition("open-tournament")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/public/competitions?page=0")
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/public/competitions/open-tournament")
  })

  it("keeps guest tokens in request bodies instead of URLs", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Check email" }), { status: 202, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ participantId: "participant-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ participantId: "participant-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    const input = { contactName: "Guest", email: "guest@example.com", type: "TEAM" as const, displayName: "Team", teamSize: 3, website: "" }
    await registerGuestParticipant("competition-1", input)
    await verifyGuestRegistration("private-token")
    await getGuestRegistrationStatus("private-token")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(input) })
    expect(fetchMock.mock.calls[1]?.[0]).not.toContain("private-token")
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ body: JSON.stringify({ token: "private-token" }) })
    expect(fetchMock.mock.calls[2]?.[0]).not.toContain("private-token")
  })

  it("loads public match pairings for the competition bracket", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await getPublicMatches("competition-1")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/public/competitions/competition-1/matches")
  })
})
