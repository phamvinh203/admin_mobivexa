export interface LoginPayload {
  email: string
  password: string
}

export type UserRole = 'ADMIN' | 'USER' | 'STAFF'

export interface AuthUser {
  id: string
  email: string
  phone: string | null
  fullName: string
  avatarUrl: string | null
  avatarPublicId: string | null
  role: UserRole
  isActive: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface LoginResponse {
  message: string
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export interface LogoutPayload {
  refreshToken: string
}

export interface LogoutResponse {
  message: string
}

export interface RefreshResponse {
  accessToken: string
  refreshToken: string
}
