import { apiRequest, resetApiClientForTests } from "@/lib/api-client"
import { setAccessToken } from "@/lib/auth-session"

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

describe("api client authentication recovery", () => {
  beforeEach(() => resetApiClientForTests())

  it("deduplicates simultaneous refreshes and retries each request once", async () => {
    setAccessToken("expired-access-token")
    let refreshCalls = 0
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith("/api/auth/refresh")) {
        refreshCalls += 1
        await new Promise((resolve) => setTimeout(resolve, 5))
        return json({ accessToken: "fresh-access-token", tokenType: "Bearer", expiresIn: 900, user: {} })
      }
      const authorization = new Headers(init?.headers).get("Authorization")
      return authorization === "Bearer fresh-access-token" ? json({ ok: true }) : json({ message: "Expired" }, 401)
    })
    vi.stubGlobal("fetch", fetchMock)

    const results = await Promise.all([apiRequest<{ ok: boolean }>("/api/test-a"), apiRequest<{ ok: boolean }>("/api/test-b")])

    expect(results).toEqual([{ ok: true }, { ok: true }])
    expect(refreshCalls).toBe(1)
    expect(fetchMock).toHaveBeenCalledTimes(5)
  })
})
