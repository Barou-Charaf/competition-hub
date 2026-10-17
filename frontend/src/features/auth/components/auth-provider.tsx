import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { queryClient } from "@/app/query-client"
import type { AuthenticationResponse, AuthStatus, AuthUser } from "@/features/auth/types/auth"
import { apiRequest, refreshAccessToken } from "@/lib/api-client"
import { clearAccessToken, setAccessToken, subscribeToSessionExpiration } from "@/lib/auth-session"

interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  bootstrapError: string | null
  establishSession: (authentication: AuthenticationResponse) => void
  updateAuthenticatedUser: (user: AuthUser) => void
  clearSession: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("bootstrapping")
  const [user, setUser] = useState<AuthUser | null>(null)
  const [bootstrapError, setBootstrapError] = useState<string | null>(null)

  const clearSession = useCallback(() => {
    clearAccessToken()
    setUser(null)
    setStatus("anonymous")
    queryClient.clear()
  }, [])

  const establishSession = useCallback((authentication: AuthenticationResponse) => {
    setAccessToken(authentication.accessToken)
    setUser(authentication.user)
    setStatus("authenticated")
    setBootstrapError(null)
  }, [])

  const updateAuthenticatedUser = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser)
  }, [])

  useEffect(() => subscribeToSessionExpiration(clearSession), [clearSession])

  useEffect(() => {
    let active = true
    async function restoreSession() {
      try {
        await refreshAccessToken()
        const restoredUser = await apiRequest<AuthUser>("/api/me", { retryAuthentication: false })
        if (active) {
          setUser(restoredUser)
          setStatus("authenticated")
        }
      } catch (error) {
        if (active) {
          clearAccessToken()
          setUser(null)
          setStatus("anonymous")
          if (error instanceof TypeError) setBootstrapError("The backend could not be reached.")
        }
      }
    }
    void restoreSession()
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({ status, user, bootstrapError, establishSession, updateAuthenticatedUser, clearSession }),
    [status, user, bootstrapError, establishSession, updateAuthenticatedUser, clearSession])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside AuthProvider")
  return context
}
