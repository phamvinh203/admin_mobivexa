import axiosInstance from '../../config/axiosInstance'
import type { BlogTagFormValues, BlogTagListResponse, BlogTagMutationResponse, MessageResponse } from './BlogTagTypes'

export async function getBlogTags(search?: string): Promise<BlogTagListResponse> {
  const { data } = await axiosInstance.get<BlogTagListResponse>('/admin/blog/tags', {
    params: search ? { search } : undefined,
  })
  return data
}

export async function createBlogTag(values: BlogTagFormValues): Promise<BlogTagMutationResponse> {
  const { data } = await axiosInstance.post<BlogTagMutationResponse>('/admin/blog/tags', values)
  return data
}

export async function updateBlogTag(id: string, values: BlogTagFormValues): Promise<BlogTagMutationResponse> {
  const { data } = await axiosInstance.put<BlogTagMutationResponse>(`/admin/blog/tags/${id}`, values)
  return data
}

export async function deleteBlogTag(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/blog/tags/${id}`)
  return data
}
