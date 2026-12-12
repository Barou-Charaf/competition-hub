export type PlatformRole = "PLATFORM_ADMIN"

export interface AuthUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  enabled: boolean
  platformRoles: PlatformRole[]
  createdAt: string
  hasProfilePhoto?: boolean
  updatedAt: string
}

export interface AuthenticationResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: AuthUser
}

export type AuthStatus = "bootstrapping" | "authenticated" | "anonymous"
