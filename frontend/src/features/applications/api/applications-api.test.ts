import { createApplication, submitApplication, uploadApplicationDocument } from "@/features/applications/api/applications-api"
import { resetApiClientForTests } from "@/lib/api-client"

const input = { organizationType: "SPORTS_CLUB" as const, proposedName: "Atlas Club", description: "Community sports club", registrationNumber: "", officialEmail: "club@example.com", phone: "+212600000000", address: "1 Main Street", city: "Rabat", website: "https://example.com" }

describe("organization application API", () => {
  beforeEach(resetApiClientForTests)

  it("creates a draft and submits through the documented endpoints", async () => {
    const responseBody = { id: "application-1", ...input, applicantUserId: "user-1", status: "DRAFT", submittedAt: null, reviewedAt: null, reviewMessage: null, rejectionReason: null, approvedOrganizationId: null, version: 0 }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(responseBody), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...responseBody, status: "PENDING_REVIEW" }), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await createApplication(input)
    await submitApplication("application-1")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/organization-applications")
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify(input))
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/organization-applications/application-1/submit")
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("POST")
  })

  it("uploads documents as multipart form data", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ id: "document-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    await uploadApplicationDocument("application-1", "OTHER", new File(["document"], "proof.pdf", { type: "application/pdf" }))
    const options = fetchMock.mock.calls[0]?.[1]
    expect(options?.body).toBeInstanceOf(FormData)
    expect((options?.body as FormData).get("documentType")).toBe("OTHER")
    expect(new Headers(options?.headers).has("Content-Type")).toBe(false)
  })
})
