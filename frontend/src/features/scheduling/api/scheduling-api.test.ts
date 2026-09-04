import { approveSchedule, compareSchedules, createDisruption, generateSchedule, getCurrentSchedule, listDisruptions, publishSchedule, reschedule } from "@/features/scheduling/api/scheduling-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("scheduling API", () => {
  beforeEach(resetApiClientForTests)

  it("uses the explicit schedule lifecycle endpoints", async () => {
    const json = { id: "schedule-1", assignments: [] }
    const fetchMock = vi.fn<typeof fetch>()
    for (let i = 0; i < 6; i += 1) fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(json), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await generateSchedule("competition-1"); await getCurrentSchedule("competition-1"); await approveSchedule("schedule-1"); await publishSchedule("schedule-1"); await reschedule("competition-1"); await compareSchedules("schedule-1", "schedule-2")
    expect(fetchMock.mock.calls.map((call) => String(call[0]))).toEqual(expect.arrayContaining([expect.stringContaining("/schedules/generate"), expect.stringContaining("/schedules/current"), expect.stringContaining("/approve"), expect.stringContaining("/publish"), expect.stringContaining("/schedules/reschedule"), expect.stringContaining("/compare/schedule-2")]))
  })

  it("records and lists disruptions", async () => {
    const input = { type: "RESOURCE_UNAVAILABLE", affectedResourceId: "resource-1", affectedStaffId: null, affectedActivityId: null, startAt: "2026-09-02T10:00:00Z", endAt: "2026-09-02T11:00:00Z", reason: "Maintenance" }
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({ id: "d-1" }), { status: 201, headers: { "Content-Type": "application/json" } })).mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await createDisruption("competition-1", input); await listDisruptions("competition-1")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(input) })
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/competitions/competition-1/disruptions")
  })
})
