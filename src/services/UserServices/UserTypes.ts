export type ManagedUserRole = 'ADMIN' | 'STAFF' | 'CUSTOMER'

export const ROLE_LABEL: Record<ManagedUserRole, string> = {
  ADMIN: 'Quản trị viên',
  STAFF: 'Nhân viên',
  CUSTOMER: 'Khách hàng',
}

export const ALL_ROLES = Object.keys(ROLE_LABEL) as ManagedUserRole[]

export interface User {
  id: string
  email: string
  phone: string | null
  fullName: string
  avatarUrl: string | null
  role: ManagedUserRole
  isActive: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface UserListParams {
  page: number
  limit: number
  search?: string
  role?: ManagedUserRole
  isActive?: boolean
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface UserListResponse {
  users: User[]
  pagination: Pagination
}

export interface UserCounts {
  addresses: number
  refreshTokens: number
}

export interface UserDetail extends User {
  _count: UserCounts
}

export interface UserDetailResponse {
  user: UserDetail
}

export interface UpdateRolePayload {
  role: ManagedUserRole
}

export interface UpdateStatusPayload {
  isActive: boolean
}

export interface UpdateUserResponse {
  message: string
  user: UserDetail
}

export interface DeleteUserResponse {
  message: string
}
