import axiosInstance from '../../config/axiosInstance'
import type { BrandFormValues, BrandListResponse, BrandMutationResponse, DeleteBrandResponse } from './BrandTypes'

function buildFormData(values: BrandFormValues): FormData {
  const formData = new FormData()
  formData.append('name', values.name)
  if (values.slug) formData.append('slug', values.slug)
  if (values.description) formData.append('description', values.description)
  if (values.isActive !== undefined) formData.append('isActive', String(values.isActive))
  if (values.logo) formData.append('logo', values.logo)
  return formData
}

export async function getBrands(): Promise<BrandListResponse> {
  const { data } = await axiosInstance.get<BrandListResponse>('/admin/brands')
  return data
}

export async function createBrand(values: BrandFormValues): Promise<BrandMutationResponse> {
  const { data } = await axiosInstance.post<BrandMutationResponse>('/admin/brands', buildFormData(values))
  return data
}

export async function updateBrand(id: string, values: BrandFormValues): Promise<BrandMutationResponse> {
  const { data } = await axiosInstance.put<BrandMutationResponse>(`/admin/brands/${id}`, buildFormData(values))
  return data
}

export async function deleteBrand(id: string): Promise<DeleteBrandResponse> {
  const { data } = await axiosInstance.delete<DeleteBrandResponse>(`/admin/brands/${id}`)
  return data
}

export async function toggleBrandStatus(id: string): Promise<BrandMutationResponse> {
  const { data } = await axiosInstance.patch<BrandMutationResponse>(`/admin/brands/${id}/status`)
  return data
}
