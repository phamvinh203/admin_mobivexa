import axiosInstance from '../../config/axiosInstance'
import type { LoginPayload, LoginResponse, LogoutPayload, LogoutResponse } from './AuthTypes'

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await axiosInstance.post<LoginResponse>('/auth/login', payload)
  return data
}

export async function logout(payload: LogoutPayload): Promise<LogoutResponse> {
  const { data } = await axiosInstance.post<LogoutResponse>('/auth/logout', payload)
  return data
}
