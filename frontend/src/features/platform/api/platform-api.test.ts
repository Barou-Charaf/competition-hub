import { approveApplication, listPlatformApplications, reactivateOrganization, requestApplicationInformation, suspendOrganization } from "@/features/platform/api/platform-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("platform administration API", () => {
  beforeEach(resetApiClientForTests)

  it("uses only the documented privileged application endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: [], totalElements: 0 }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "application-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ application: { id: "application-1" }, organization: { id: "organization-1" } }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await listPlatformApplications("PENDING_REVIEW")
    await requestApplicationInformation("application-1", "Provide a clearer registration document.")
    await approveApplication("application-1")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/platform/organization-applications?")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("status=PENDING_REVIEW")
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(JSON.stringify({ message: "Provide a clearer registration document." }))
    expect(fetchMock.mock.calls[2]?.[0]).toContain("/api/platform/organization-applications/application-1/approve")
  })

  it("records a reason for suspension and reactivation", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => new Response(JSON.stringify({ id: "organization-1" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await suspendOrganization("organization-1", "Policy review")
    await reactivateOrganization("organization-1", "Review completed")
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ reason: "Policy review" }))
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(JSON.stringify({ reason: "Review completed" }))
  })
})
