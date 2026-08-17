import axiosInstance from '../../config/axiosInstance'
import type {
  OrderListParams,
  OrderListResponse,
  OrderDetailResponse,
  UpdateOrderStatusPayload,
  UpdatePaymentStatusPayload,
  UpdateOrderResponse,
} from './OrderTypes'

export async function getOrders(params: OrderListParams): Promise<OrderListResponse> {
  const { data } = await axiosInstance.get<OrderListResponse>('/admin/orders', { params })
  return data
}

export async function getOrderById(id: string): Promise<OrderDetailResponse> {
  const { data } = await axiosInstance.get<OrderDetailResponse>(`/admin/orders/${id}`)
  return data
}

/** Backend chỉ nhận các bước chuyển hợp lệ (xem ORDER_TRANSITIONS ở orderStatus.ts);
 *  chuyển sang CANCELLED sẽ hoàn lại tồn kho cho mọi phiên bản trong đơn. */
export async function updateOrderStatus(
  id: string,
  payload: UpdateOrderStatusPayload,
): Promise<UpdateOrderResponse> {
  const { data } = await axiosInstance.patch<UpdateOrderResponse>(`/admin/orders/${id}/status`, payload)
  return data
}

export async function updateOrderPayment(
  id: string,
  payload: UpdatePaymentStatusPayload,
): Promise<UpdateOrderResponse> {
  const { data } = await axiosInstance.patch<UpdateOrderResponse>(`/admin/orders/${id}/payment`, payload)
  return data
}
