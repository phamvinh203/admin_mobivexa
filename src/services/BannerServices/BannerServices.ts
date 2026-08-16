import axiosInstance from '../../config/axiosInstance'
import { buildFormData } from '../../utils/formData'
import type {
  BannerFormValues,
  BannerListParams,
  BannerListResponse,
  BannerMutationResponse,
  DeleteBannerResponse,
} from './BannerTypes'

export async function getBanners(params: BannerListParams): Promise<BannerListResponse> {
  const { data } = await axiosInstance.get<BannerListResponse>('/admin/banners', { params })
  return data
}

export async function createBanner(values: BannerFormValues): Promise<BannerMutationResponse> {
  const { data } = await axiosInstance.post<BannerMutationResponse>('/admin/banners', buildFormData(values))
  return data
}

export async function updateBanner(id: string, values: BannerFormValues): Promise<BannerMutationResponse> {
  const { data } = await axiosInstance.put<BannerMutationResponse>(`/admin/banners/${id}`, buildFormData(values))
  return data
}

export async function deleteBanner(id: string): Promise<DeleteBannerResponse> {
  const { data } = await axiosInstance.delete<DeleteBannerResponse>(`/admin/banners/${id}`)
  return data
}

export async function toggleBannerStatus(id: string): Promise<BannerMutationResponse> {
  const { data } = await axiosInstance.patch<BannerMutationResponse>(`/admin/banners/${id}/status`)
  return data
}
