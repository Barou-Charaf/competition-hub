import { addParticipantMember, approveParticipant, listMyParticipants, registerParticipant, rejectParticipant } from "@/features/participants/api/participants-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("participant API", () => {
  beforeEach(resetApiClientForTests)

  it("registers an entry and lists only the current user's registrations", async () => {
    const response = { id: "participant-1", competitionId: "competition-1", type: "TEAM", displayName: "Atlas Team", status: "PENDING" }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(response), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: [] }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await registerParticipant("competition-1", "TEAM", "Atlas Team")
    await listMyParticipants()

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/participants")
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ type: "TEAM", displayName: "Atlas Team" }))
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/me/participants")
  })

  it("uses explicit review and team-member commands", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockImplementation(async () => new Response(JSON.stringify({ id: "participant-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await approveParticipant("competition-1", "participant-1")
    await rejectParticipant("competition-1", "participant-1", "Eligibility could not be verified.")
    await addParticipantMember("competition-1", "participant-1", "11111111-1111-1111-1111-111111111111", "PLAYER")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/approve")
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(JSON.stringify({ reason: "Eligibility could not be verified." }))
    expect(fetchMock.mock.calls[2]?.[1]?.body).toBe(JSON.stringify({ userId: "11111111-1111-1111-1111-111111111111", role: "PLAYER" }))
  })
})
