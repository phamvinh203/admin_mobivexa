import axiosInstance from '../../config/axiosInstance'
import type {
  CategoryFormValues,
  CategoryListResponse,
  CategoryMutationResponse,
  DeleteCategoryResponse,
} from './CategoryTypes'

function buildFormData(values: CategoryFormValues): FormData {
  const formData = new FormData()
  formData.append('name', values.name)
  if (values.slug) formData.append('slug', values.slug)
  if (values.description) formData.append('description', values.description)
  if (values.parentId) formData.append('parentId', values.parentId)
  if (values.sortOrder !== undefined) formData.append('sortOrder', String(values.sortOrder))
  if (values.isActive !== undefined) formData.append('isActive', String(values.isActive))
  if (values.image) formData.append('image', values.image)
  return formData
}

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
