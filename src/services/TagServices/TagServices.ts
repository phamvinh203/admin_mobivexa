import axiosInstance from '../../config/axiosInstance'
import type { CreateTagPayload, TagListResponse, TagMutationResponse, DeleteTagResponse } from './TagTypes'

export async function getTags(): Promise<TagListResponse> {
  const { data } = await axiosInstance.get<TagListResponse>('/admin/tags')
  return data
}

export async function createTag(payload: CreateTagPayload): Promise<TagMutationResponse> {
  const { data } = await axiosInstance.post<TagMutationResponse>('/admin/tags', payload)
  return data
}

export async function deleteTag(id: string): Promise<DeleteTagResponse> {
  const { data } = await axiosInstance.delete<DeleteTagResponse>(`/admin/tags/${id}`)
  return data
}
