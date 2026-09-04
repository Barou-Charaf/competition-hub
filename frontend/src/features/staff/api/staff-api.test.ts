import { addStaffAvailability, assignCompetitionStaff, listStaffAvailability, removeCompetitionStaff } from "@/features/staff/api/staff-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("competition staff API", () => {
  beforeEach(resetApiClientForTests)

  it("assigns and removes staff through explicit endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "staff-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)

    await assignCompetitionStaff("competition-1", "11111111-1111-1111-1111-111111111111", "REFEREE")
    await removeCompetitionStaff("competition-1", "staff-1")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/competitions/competition-1/staff")
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ userId: "11111111-1111-1111-1111-111111111111", role: "REFEREE" }))
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("DELETE")
  })

  it("writes and reads staff availability windows", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    const startAt = "2026-10-10T09:00:00.000Z"
    const endAt = "2026-10-10T17:00:00.000Z"

    await addStaffAvailability("competition-1", "staff-1", startAt, endAt, "AVAILABLE")
    await listStaffAvailability("competition-1", "staff-1")

    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ startAt, endAt, type: "AVAILABLE" }))
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/competitions/competition-1/staff/staff-1/availability")
  })
})
