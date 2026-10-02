import axiosInstance from '../../config/axiosInstance'
import type {
  BlogContentTypesResponse,
  BlogPostDetailResponse,
  BlogPostFormPayload,
  BlogPostListParams,
  BlogPostListResponse,
  BlogPostMutationResponse,
  BlogPostStatusPayload,
  BlogPostStatusResponse,
  BlogProductOptionsResponse,
  CoverImageResponse,
  MessageResponse,
  PreviewTokenResponse,
  UploadContentImageResponse,
} from './BlogPostTypes'

export async function getBlogPosts(params: BlogPostListParams): Promise<BlogPostListResponse> {
  const { data } = await axiosInstance.get<BlogPostListResponse>('/admin/blog/posts', { params })
  return data
}

export async function getBlogPostById(id: string): Promise<BlogPostDetailResponse> {
  const { data } = await axiosInstance.get<BlogPostDetailResponse>(`/admin/blog/posts/${id}`)
  return data
}

export async function createBlogPost(payload: BlogPostFormPayload): Promise<BlogPostMutationResponse> {
  const { data } = await axiosInstance.post<BlogPostMutationResponse>('/admin/blog/posts', payload)
  return data
}

export async function updateBlogPost(id: string, payload: BlogPostFormPayload): Promise<BlogPostMutationResponse> {
  const { data } = await axiosInstance.put<BlogPostMutationResponse>(`/admin/blog/posts/${id}`, payload)
  return data
}

export async function updateBlogPostStatus(
  id: string,
  payload: BlogPostStatusPayload,
): Promise<BlogPostStatusResponse> {
  const { data } = await axiosInstance.patch<BlogPostStatusResponse>(`/admin/blog/posts/${id}/status`, payload)
  return data
}

export async function deleteBlogPost(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/blog/posts/${id}`)
  return data
}

export async function updateBlogPostCover(id: string, image: File): Promise<CoverImageResponse> {
  const formData = new FormData()
  formData.append('image', image)
  const { data } = await axiosInstance.put<CoverImageResponse>(`/admin/blog/posts/${id}/cover`, formData)
  return data
}

export async function deleteBlogPostCover(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/blog/posts/${id}/cover`)
  return data
}

export async function createBlogPreviewToken(id: string): Promise<PreviewTokenResponse> {
  const { data } = await axiosInstance.post<PreviewTokenResponse>(`/admin/blog/posts/${id}/preview-token`)
  return data
}

/** Dùng làm `onUploadImage` của `RichTextEditor` ở chế độ blog (FR-blog-017). */
export async function uploadBlogContentImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append('image', file)
  const { data } = await axiosInstance.post<UploadContentImageResponse>('/admin/blog/images', formData)
  return data.url
}

export async function getBlogProductOptions(q: string, limit = 10): Promise<BlogProductOptionsResponse> {
  const { data } = await axiosInstance.get<BlogProductOptionsResponse>('/admin/blog/product-options', {
    params: { q, limit },
  })
  return data
}

/** Route công khai (`/api/blog/content-types`, mục 2.7) — cũng dùng được ở admin,
 *  đây là danh sách 14 giá trị cố định (DEC-blog-01), không cần bản `/admin` riêng. */
export async function getBlogContentTypes(): Promise<BlogContentTypesResponse> {
  const { data } = await axiosInstance.get<BlogContentTypesResponse>('/blog/content-types')
  return data
}
