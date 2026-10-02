import axiosInstance from '../../config/axiosInstance'
import type { MessageResponse } from '../ProductServices/ProductTypes'
import type {
  CouponFormValues,
  CouponListParams,
  CouponListResponse,
  CouponMutationResponse,
} from './CouponTypes'

export async function getCoupons(params: CouponListParams): Promise<CouponListResponse> {
  const { data } = await axiosInstance.get<CouponListResponse>('/admin/coupons', { params })
  return data
}

export async function createCoupon(values: CouponFormValues): Promise<CouponMutationResponse> {
  const { data } = await axiosInstance.post<CouponMutationResponse>('/admin/coupons', values)
  return data
}

export async function updateCoupon(id: string, values: CouponFormValues): Promise<CouponMutationResponse> {
  const { data } = await axiosInstance.put<CouponMutationResponse>(`/admin/coupons/${id}`, values)
  return data
}

export async function toggleCouponStatus(id: string): Promise<CouponMutationResponse> {
  const { data } = await axiosInstance.patch<CouponMutationResponse>(`/admin/coupons/${id}/status`)
  return data
}

export async function deleteCoupon(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/coupons/${id}`)
  return data
}
