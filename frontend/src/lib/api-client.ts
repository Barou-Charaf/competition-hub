import type { AuthenticationResponse } from "@/features/auth/types/auth"
import { getAccessToken, notifySessionExpired, setAccessToken } from "@/lib/auth-session"
import { ApiError, type ApiErrorBody } from "@/lib/errors"

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:9090").replace(/\/$/, "")

interface ApiRequestOptions extends RequestInit {
  retryAuthentication?: boolean
}

let refreshPromise: Promise<AuthenticationResponse> | null = null

async function parseError(response: Response) {
  let body: Partial<ApiErrorBody> = {}
  try {
    body = (await response.json()) as Partial<ApiErrorBody>
  } catch {
    // The backend normally returns JSON, but network infrastructure may not.
  }
  return new ApiError({
    status: response.status,
    code: body.code ?? `HTTP_${response.status}`,
    message: body.message ?? "The request could not be completed.",
    path: body.path,
    details: body.details ?? [],
  })
}

async function parseSuccess<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T
  const contentType = response.headers.get("content-type")
  if (contentType?.includes("application/json")) return response.json() as Promise<T>
  return response.blob() as Promise<T>
}

async function refreshAccessTokenInternal() {
  const response = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  })
  if (!response.ok) throw await parseError(response)
  const authentication = await parseSuccess<AuthenticationResponse>(response)
  setAccessToken(authentication.accessToken)
  return authentication
}

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshAccessTokenInternal()
      .catch((error) => {
        notifySessionExpired()
        throw error
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { retryAuthentication = true, headers: suppliedHeaders, ...requestOptions } = options
  const headers = new Headers(suppliedHeaders)
  headers.set("Accept", "application/json")
  if (requestOptions.body && !(requestOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  const token = getAccessToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers,
    credentials: "include",
  })

  if (response.status === 401 && retryAuthentication) {
    await refreshAccessToken()
    return apiRequest<T>(path, { ...options, retryAuthentication: false })
  }
  if (!response.ok) throw await parseError(response)
  return parseSuccess<T>(response)
}

export function apiUrl(path: string) {
  return `${API_URL}${path}`
}

export function resetApiClientForTests() {
  refreshPromise = null
  setAccessToken(null)
}
