import { replaceOrganizationLogo } from "@/features/organizations/api/organizations-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("organizations API", () => {
  beforeEach(resetApiClientForTests)

  it("uploads a replacement logo as multipart data", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ filename: "club.png", contentType: "image/png", sizeBytes: 8 }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    const file = new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "club.png", { type: "image/png" })
    await replaceOrganizationLogo("organization-1", file)
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/organizations/organization-1/logo")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST" })
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBeInstanceOf(FormData)
  })
})
