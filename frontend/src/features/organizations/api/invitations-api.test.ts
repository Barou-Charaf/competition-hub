import { acceptInvitation, previewInvitation } from "@/features/organizations/api/invitations-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("invitation acceptance API", () => {
  beforeEach(resetApiClientForTests)

  it("previews publicly and accepts through the documented token endpoints", async () => {
    const preview = { organizationName: "Atlas Club", targetRole: "STAFF", maskedEmail: "m***@example.com", expiresAt: "2026-09-02T10:00:00Z" }
    const acceptance = { organization: { id: "organization-1", name: "Atlas Club" }, membership: { id: "membership-1" } }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(preview), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(acceptance), { status: 201, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    await previewInvitation("safe-token")
    await acceptInvitation("safe-token")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/invitations/safe-token")
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBeUndefined()
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/invitations/safe-token/accept")
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("POST")
  })
})
