let accessToken: string | null = null
const expirationListeners = new Set<() => void>()

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function clearAccessToken() {
  accessToken = null
}

export function subscribeToSessionExpiration(listener: () => void) {
  expirationListeners.add(listener)
  return () => { expirationListeners.delete(listener) }
}

export function notifySessionExpired() {
  clearAccessToken()
  expirationListeners.forEach((listener) => listener())
}
