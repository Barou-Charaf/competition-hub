import { changePassword, updateProfile } from "@/features/profile/api/profile-api"
import { resetApiClientForTests } from "@/lib/api-client"

describe("profile API", () => {
  beforeEach(resetApiClientForTests)

  it("updates profile data and changes the password through current-user endpoints", async () => {
    const updatedUser = { id: "user-1", name: "Updated Name", email: "user@example.com" }
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(updatedUser), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)

    await updateProfile("Updated Name")
    await changePassword("current-password", "new-secure-password")

    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/me")
    expect(fetchMock.mock.calls[0]?.[1]).toEqual(expect.objectContaining({ method: "PATCH", body: JSON.stringify({ name: "Updated Name" }) }))
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/me/password")
    expect(fetchMock.mock.calls[1]?.[1]).toEqual(expect.objectContaining({ method: "PATCH", body: JSON.stringify({ currentPassword: "current-password", newPassword: "new-secure-password" }) }))
  })
})
