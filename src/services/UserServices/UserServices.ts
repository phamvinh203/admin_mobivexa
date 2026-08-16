import axiosInstance from '../../config/axiosInstance'
import type {
  UserListParams,
  UserListResponse,
  UserDetailResponse,
  UpdateRolePayload,
  UpdateStatusPayload,
  UpdateUserResponse,
  DeleteUserResponse,
} from './UserTypes'

export async function getUsers(params: UserListParams): Promise<UserListResponse> {
  const { data } = await axiosInstance.get<UserListResponse>('/admin/users', { params })
  return data
}

export async function getUserById(id: string): Promise<UserDetailResponse> {
  const { data } = await axiosInstance.get<UserDetailResponse>(`/admin/users/${id}`)
  return data
}

export async function updateUserRole(id: string, payload: UpdateRolePayload): Promise<UpdateUserResponse> {
  const { data } = await axiosInstance.patch<UpdateUserResponse>(`/admin/users/${id}/role`, payload)
  return data
}

export async function updateUserStatus(id: string, payload: UpdateStatusPayload): Promise<UpdateUserResponse> {
  const { data } = await axiosInstance.patch<UpdateUserResponse>(`/admin/users/${id}/status`, payload)
  return data
}

export async function deleteUser(id: string): Promise<DeleteUserResponse> {
  const { data } = await axiosInstance.delete<DeleteUserResponse>(`/admin/users/${id}`)
  return data
}
