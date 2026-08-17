import axiosInstance from '../../config/axiosInstance'
import type { InventoryParams, InventoryResponse } from './InventoryTypes'

/** GET /admin/inventory — trả về phiên bản đã sắp xếp tồn kho tăng dần,
 *  kèm summary toàn kho và pagination. */
export async function getInventory(params: InventoryParams): Promise<InventoryResponse> {
  const { data } = await axiosInstance.get<InventoryResponse>('/admin/inventory', { params })
  return data
}
