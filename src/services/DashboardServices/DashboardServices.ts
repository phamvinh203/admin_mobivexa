import axiosInstance from '../../config/axiosInstance'
import type { DashboardStats } from './DashboardTypes'

/** Cả 5 khối số liệu trang Tổng quan về trong MỘT request — dashboard cần tất cả
 *  nên gọi lẻ thành 5 endpoint chỉ khiến sidebar chờ lâu hơn cho cùng một dữ liệu. */
export async function getDashboard(): Promise<DashboardStats> {
  const { data } = await axiosInstance.get<DashboardStats>('/admin/dashboard')
  return data
}
