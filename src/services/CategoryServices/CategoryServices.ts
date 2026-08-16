import axiosInstance from '../../config/axiosInstance'
import { buildFormData } from '../../utils/formData'
import type {
  CategoryFormValues,
  CategoryListResponse,
  CategoryMutationResponse,
  DeleteCategoryResponse,
} from './CategoryTypes'

export async function getCategories(): Promise<CategoryListResponse> {
  const { data } = await axiosInstance.get<CategoryListResponse>('/admin/categories')
  return data
}

export async function createCategory(values: CategoryFormValues): Promise<CategoryMutationResponse> {
  const { data } = await axiosInstance.post<CategoryMutationResponse>('/admin/categories', buildFormData(values))
  return data
}

export async function updateCategory(id: string, values: CategoryFormValues): Promise<CategoryMutationResponse> {
  const { data } = await axiosInstance.put<CategoryMutationResponse>(`/admin/categories/${id}`, buildFormData(values))
  return data
}

export async function deleteCategory(id: string): Promise<DeleteCategoryResponse> {
  const { data } = await axiosInstance.delete<DeleteCategoryResponse>(`/admin/categories/${id}`)
  return data
}

export async function toggleCategoryStatus(id: string): Promise<CategoryMutationResponse> {
  const { data } = await axiosInstance.patch<CategoryMutationResponse>(`/admin/categories/${id}/status`)
  return data
}
