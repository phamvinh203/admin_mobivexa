import axiosInstance from '../../config/axiosInstance'
import type {
  BlogCategoryFormValues,
  BlogCategoryListResponse,
  BlogCategoryMutationResponse,
  MessageResponse,
} from './BlogCategoryTypes'

export async function getBlogCategories(): Promise<BlogCategoryListResponse> {
  const { data } = await axiosInstance.get<BlogCategoryListResponse>('/admin/blog/categories')
  return data
}

export async function createBlogCategory(values: BlogCategoryFormValues): Promise<BlogCategoryMutationResponse> {
  const { data } = await axiosInstance.post<BlogCategoryMutationResponse>('/admin/blog/categories', values)
  return data
}

export async function updateBlogCategory(
  id: string,
  values: BlogCategoryFormValues,
): Promise<BlogCategoryMutationResponse> {
  const { data } = await axiosInstance.put<BlogCategoryMutationResponse>(`/admin/blog/categories/${id}`, values)
  return data
}

export async function deleteBlogCategory(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/blog/categories/${id}`)
  return data
}

export async function toggleBlogCategoryStatus(id: string): Promise<BlogCategoryMutationResponse> {
  const { data } = await axiosInstance.patch<BlogCategoryMutationResponse>(`/admin/blog/categories/${id}/status`)
  return data
}
