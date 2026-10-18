import { addResourceAvailability, changeResourceStatus, createResource, createVenue, removeResourceAvailability, searchVenueSuggestions } from "@/features/resources/api/resources-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("resources API", () => {
  beforeEach(resetApiClientForTests)

  it("uses the organization and venue creation endpoints", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "venue-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "resource-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)

    const venue = { name: "Atlas Arena", address: "1 Main Road", city: "Rabat", latitude: null, longitude: null, description: "" }
    const resource = { name: "Court A", type: "COURT", capacity: 80 }
    await createVenue("organization-1", venue)
    await createResource("venue-1", resource)

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/organizations/organization-1/venues")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(venue) })
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/venues/venue-1/resources")
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "POST", body: JSON.stringify(resource) })
  })

  it("uses explicit status and availability endpoints", async () => {
    const availability = { startAt: "2026-09-02T10:00:00.000Z", endAt: "2026-09-02T12:00:00.000Z", type: "AVAILABLE" as const, reason: "Training" }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "resource-1", status: "UNAVAILABLE" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "availability-1" }), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)

    await changeResourceStatus("resource-1", "UNAVAILABLE")
    await addResourceAvailability("resource-1", availability)
    await removeResourceAvailability("resource-1", "availability-1")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/resources/resource-1/status")
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ status: "UNAVAILABLE" }) })
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/resources/resource-1/availability")
    expect(fetchMock.mock.calls[2]?.[0]).toContain("/api/resources/resource-1/availability/availability-1")
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({ method: "DELETE" })
  })

  it("searches localized venue suggestions through the backend proxy", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify([]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }))
    vi.stubGlobal("fetch", fetchMock)

    await searchVenueSuggestions("organization-1", "Stade Beni Mellal", "fr")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/organizations/organization-1/venue-suggestions?")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("query=Stade+Beni+Mellal")
    expect(fetchMock.mock.calls[0]?.[0]).toContain("language=fr")
  })
})
